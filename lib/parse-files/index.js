const parseModule = require('../parse')
const { transformAst } = require('../parse/transform-ast.js')
const { handleParseError } = parseModule
const lookmlParser = { parse: parseModule, parseAst: parseModule.parseAst }
const maybeYamlParser = { parse: require('../maybe-yaml-parse') } 
const Promise = require('bluebird')
const path = require("path")
const defaultConsole = console
const { loadFileObjects } = require('./file-loader.js')
const xf = require("../transformations/index.js")
const indexBy = require("../common/index-by.js")
const isMetaKey = require("../common/is-meta-key.js")
const normalizeError = require("../common/normalize-error.js")
const CustomConsole = require("../common/custom-console.js")
const { FileCache, hashContent } = require('../cache')
const { performance } = require('node:perf_hooks')

async function lookmlParser_parseFilesRaw(options = {}) {
	const {
		input,
		source,
		cwd,
		globOptions = {},
		readFileOptions = { encoding: 'utf-8' },
		readFileConcurrency = 4,
		conditionalCommentString,
		console: consoleOpt = defaultConsole,
		trace = {},
		fileOutput = 'by-name',
		ast = false,
		includeAst = false,
		buildStrings = false
	} = options

	let console = new CustomConsole(consoleOpt)
	const wantAst = Boolean(ast || includeAst)
	const cache = options.fileCache || new FileCache({
		cache: options.cache,
		cacheDir: options.cacheDir,
		cacheMaxMb: options.cacheMaxMb,
		strings: buildStrings,
		ast: wantAst,
		conditionalCommentString
	})

	const { fileObjects, gitInfo, rootPath, initialGlob } = await loadFileObjects({
		...options,
		console
	})
	if (options._loadMeta) {
		options._loadMeta.rootPath = rootPath
		options._loadMeta.initialGlob = initialGlob
	}

	const files = await Promise.map(fileObjects, async (fileObject) => {
		const $file_path = fileObject.path
		let typeRegex = /\.?([-_a-zA-Z0-9]+)(\.lkml|\.lookml)?$/i
		const $file_name = path.basename($file_path).replace(typeRegex, '')
		const [match, $file_type, $file_supertype] = path.basename($file_path).match(typeRegex) || []
		const $file_rel = $file_path.replace(typeRegex, '')

		// 1. Fast cache check (stat-based: path + size + mtime)
		const stat = typeof fileObject.stat === 'function' ? fileObject.stat() : null
		if (stat) {
			const cached = cache.get($file_path, stat)
			if (cached) {
				return {
					...cached,
					$file_path, $file_rel, $file_name, $file_type
				}
			}
		}

		var file, result;
		var contentHash;
		try {
			file = await fileObject.read()
			contentHash = fileObject.oid || hashContent(file)

			// 2. Full cache check (hash-based)
			const cachedByHash = cache.getByHash($file_path, contentHash, stat)
			if (cachedByHash) {
				return {
					...cachedByHash,
					$file_path, $file_rel, $file_name, $file_type
				}
			}

			if ($file_supertype == '.lookml') {
				result = maybeYamlParser.parse(file)
				if (/\.dashboard\.lookml$/i.test($file_path)) {
					result = { dashboard: { [$file_name]: result } }
				}
			} else {
				const pegAst = lookmlParser.parseAst(file, { conditionalCommentString })
				result = transformAst(pegAst, { _isInner: true, conditionalCommentString, buildStrings, buildIncludeEpochs: true })
				if (wantAst) {
					result.$ast = pegAst
				}
			}
		} catch (e) {
			result = { $error: handleParseError(e, file) }
			if (!contentHash && file) {
				contentHash = hashContent(file)
			}
		}

		if (contentHash) {
			cache.set($file_path, { stat, contentHash, parsed: result })
		}

		return {
			...result,
			$file_path, $file_rel, $file_name, $file_type
		}
	}, { concurrency: readFileConcurrency })

	if (!options.fileCache) {
		cache.saveDiskCache()
	}

	const manifest = files.find(f => isRootManifestPath(f.$file_path))
	const project = {
		...(files.some(f => f.$error) ? { errors: files.map(f => f.$error ? normalizeError(f.$error, f) : null).filter(Boolean) } : {}),
		file: files.reduce(indexBy(f => f.$file_path.replace(/\.(lkml|lookml)$/i, '')), {}),
		manifest,
		...(gitInfo ? { info: [gitInfo] } : {})
	}
	return project
}

async function lookmlParser_parseFiles(options = {}) {
	const startTime = performance.now()
	const {
		input,
		source,
		cwd,
		globOptions = {},
		readFileOptions = { encoding: 'utf-8' },
		readFileConcurrency = 4,
		conditionalCommentString,
		console: consoleOpt = defaultConsole,
		trace = {},
		fileOutput = 'by-name',
		transformations,
		getPositions,
		fastPositions
	} = options

	let console = new CustomConsole(consoleOpt)
	const inputPattern = input !== undefined ? input : source

	// Normalize feature flags (with backward-compatibility resolution)
	let modelAssembly = options.modelAssembly !== undefined ? Boolean(options.modelAssembly) : true
	let extensions = options.extensions !== undefined
		? Boolean(options.extensions)
		: (transformations && transformations.applyExtensionsRefinements !== undefined ? Boolean(transformations.applyExtensionsRefinements) : true)

	const removeAbstractOpt = transformations && transformations.removeAbstract !== undefined ? Boolean(transformations.removeAbstract) : extensions

	let strings = options.strings !== undefined
		? Boolean(options.strings)
		: (options.dropStrings !== undefined ? !options.dropStrings : true)

	let legacyFileMetadata = options.legacyFileMetadata !== undefined
		? Boolean(options.legacyFileMetadata)
		: (options.dropFileAdditional !== undefined ? !options.dropFileAdditional : (transformations && transformations.dropFileAdditional !== undefined ? !transformations.dropFileAdditional : false))

	let positions = options.positions !== undefined
		? Boolean(options.positions)
		: (options.addPositions !== undefined ? Boolean(options.addPositions) : (transformations && transformations.addPositions !== undefined ? Boolean(transformations.addPositions) : Boolean(getPositions)))

	let ast = options.ast !== undefined
		? Boolean(options.ast)
		: (options.includeAst !== undefined ? Boolean(options.includeAst) : (transformations && transformations.includeAst !== undefined ? Boolean(transformations.includeAst) : false))

	let indexRefinementsExtensions = options.indexRefinementsExtensions !== undefined
		? Boolean(options.indexRefinementsExtensions)
		: (transformations && transformations.indexRefinementsExtensions !== undefined ? Boolean(transformations.indexRefinementsExtensions) : false)

	let constants = options.constants !== undefined
		? Boolean(options.constants)
		: (options.applyConstants !== undefined ? Boolean(options.applyConstants) : (transformations && transformations.applyConstants !== undefined ? Boolean(transformations.applyConstants) : true))

	let inclusionMetadata = options.inclusionMetadata !== undefined
		? Boolean(options.inclusionMetadata)
		: (transformations && transformations.inclusionMetadata !== undefined ? Boolean(transformations.inclusionMetadata) : true)

	const validationMode = Boolean(options.validationMode)

	if (validationMode) {
		const isExplicitTrue = (val) => val === true
		if (
			isExplicitTrue(options.ast) ||
			isExplicitTrue(options.includeAst) ||
			isExplicitTrue(options.positions) ||
			isExplicitTrue(options.addPositions) ||
			Boolean(getPositions) ||
			isExplicitTrue(options.legacyFileMetadata) ||
			isExplicitTrue(options.strings) ||
			isExplicitTrue(options.indexRefinementsExtensions) ||
			isExplicitTrue(options.inclusionMetadata) ||
			options.dropStrings === false ||
			options.dropFileAdditional === false ||
			(transformations && isExplicitTrue(transformations.includeAst)) ||
			(transformations && isExplicitTrue(transformations.inclusionMetadata))
		) {
			throw new Error("validationMode cannot be combined with options that request content or metadata (e.g. ast, positions, strings, legacyFileMetadata).")
		}
		strings = false
		legacyFileMetadata = false
		positions = false
		ast = false
		indexRefinementsExtensions = false
		inclusionMetadata = false
	}

	const needsIndexRefinementsExtensions = Boolean(indexRefinementsExtensions || positions)
	if (needsIndexRefinementsExtensions && !extensions) {
		console.warn("Warning: indexRefinementsExtensions requires extensions. Enabling extensions.")
		extensions = true
	}

	// Dependency check: extensions requires modelAssembly
	if (extensions && !modelAssembly) {
		console.warn("Warning: extensions option requires modelAssembly. Enabling modelAssembly.")
		modelAssembly = true
	}

	if (constants && !modelAssembly) {
		console.warn("Warning: constants option requires modelAssembly. Enabling modelAssembly.")
		modelAssembly = true
	}

	if (options.inclusionMetadata === true && !modelAssembly) {
		console.warn("Warning: inclusionMetadata option requires modelAssembly. Enabling modelAssembly.")
		modelAssembly = true
	}

	const needsStrings = strings || positions

	const cache = options.fileCache || new FileCache({
		cache: options.cache,
		cacheDir: options.cacheDir,
		cacheMaxMb: options.cacheMaxMb,
		strings: needsStrings,
		ast,
		conditionalCommentString
	})

	// Step 1 & 2: Parse raw files into project
	const loadMeta = {}
	const project = await lookmlParser_parseFilesRaw({
		input: inputPattern,
		gitRef: options.gitRef,
		cwd,
		globOptions,
		readFileOptions,
		readFileConcurrency,
		conditionalCommentString,
		console,
		trace,
		fileOutput: 'by-name',
		ast,
		buildStrings: needsStrings,
		fileCache: cache,
		_loadMeta: loadMeta
	})

	const files = project.file ? Object.values(project.file) : []

	// Run type validation and normalization across files
	const globalRepeatedKeys = new Set()
	const { typeValidationAndNormalization } = require('../parse/transform-ast.js')

	function collectRepeatedKeys(obj) {
		if (!obj || typeof obj !== 'object') return
		for (const k of Object.keys(obj)) {
			if (isMetaKey(k)) continue
			const val = obj[k]
			if (Array.isArray(val) && val.length > 1) {
				globalRepeatedKeys.add(k)
			}
			if (val && typeof val === 'object') {
				if (Array.isArray(val)) {
					val.forEach(collectRepeatedKeys)
				} else {
					for (const nk of Object.keys(val)) {
						if (isMetaKey(nk)) continue
						if (Array.isArray(val[nk])) {
							if (!nk.startsWith('+') && val[nk].length > 1) globalRepeatedKeys.add(k)
							val[nk].forEach(collectRepeatedKeys)
						}
					}
				}
			}
		}
	}

	for (const f of files) {
		if (!isYamlLookmlPath(f.$file_path)) {
			collectRepeatedKeys(f)
		}
	}

	for (const f of files) {
		if (f.$error) {
			f.$error = normalizeError(f.$error, f)
		} else if (!isYamlLookmlPath(f.$file_path)) {
			typeValidationAndNormalization(f, { globalRepeatedKeys, ...transformations, getPositions, fastPositions }, isManifestScopePath(f.$file_path) ? 'manifest' : 'model')
		}
		if (validationMode) {
			const rawFErrors = collectErrorsFromObj(f)
			if (rawFErrors.length > 0) {
				f.$errors = rawFErrors.map(err => normalizeError(err, f))
			}
		}
	}

	const allInfoMap = new Map()
	for (const f of files) {
		if (Array.isArray(f.$info)) {
			for (const item of f.$info) {
				if (item && item.property && !allInfoMap.has(item.property)) {
					allInfoMap.set(item.property, item)
				}
			}
		}
	}
	const projectInfo = Array.from(allInfoMap.values())
	if (projectInfo.length > 0) {
		project.info = [...(project.info || []), ...projectInfo]
	}

	// Aggregate file errors and validation errors into project.errors for all runs
	const aggregatedErrors = []
	if (project.errors && Array.isArray(project.errors)) {
		for (const err of project.errors) {
			const normErr = normalizeError(err)
			if (!aggregatedErrors.some(e => e.code === normErr.code && e.message === normErr.message)) {
				aggregatedErrors.push(normErr)
			}
		}
	}
	for (const f of files) {
		if (f.$error) {
			const normErr = normalizeError(f.$error, f)
			if (!aggregatedErrors.some(e => e.code === normErr.code && e.message === normErr.message)) {
				aggregatedErrors.push(normErr)
			}
		}
		const fErrors = collectErrorsFromObj(f)
		for (const err of fErrors) {
			const normErr = normalizeError(err, f)
			if (!aggregatedErrors.some(e => e.code === normErr.code && e.message === normErr.message)) {
				aggregatedErrors.push(normErr)
			}
		}
	}
	if (aggregatedErrors.length > 0) {
		project.errors = aggregatedErrors
	}

	// Step 3: Model Assembly
	if (modelAssembly) {
		xf.assembleModels(project, {
			trace,
			inclusionMetadata,
			rootPath: loadMeta.rootPath,
			initialGlob: loadMeta.initialGlob
		})
	}

	// Step 4: Extensions & Refinements
	if (extensions) {
		xf.applyExtensionsRefinements(project, { indexRefinementsExtensions: needsIndexRefinementsExtensions })
		if (removeAbstractOpt) {
			xf.removeAbstract(project)
		}
	}

	// Step 5: Line Position Index
	if (positions) {
		xf.addPositions(project, { fastPositions, ...(typeof getPositions === 'object' ? getPositions : typeof options.addPositions === 'object' ? options.addPositions : {}) })
	}

	// Step 5b: Constant Interpolation
	if (constants) {
		xf.applyConstants(project)
	}

	// Step 6: File Output Representation
	const manifest = project.manifest
	switch (fileOutput) {
		case 'by-name':
			// Default representation
			break;
		case 'none':
			delete project.file
			break;
		case 'array':
			delete project.file;
			project.files = files;
			break;
		case 'by-type':
			delete project.file;
			project.file = {
				model: files.filter(f => (f.$file_type || getFileType(f.$file_path)) == "model").reduce(indexBy(f => f.$file_rel || getFileRel(f.$file_path)), {}),
				view: files.filter(f => (f.$file_type || getFileType(f.$file_path)) == "view").reduce(indexBy(f => f.$file_rel || getFileRel(f.$file_path)), {}),
				explore: files.filter(f => (f.$file_type || getFileType(f.$file_path)) == "explore").reduce(indexBy(f => f.$file_rel || getFileRel(f.$file_path)), {}),
				manifest
			};
			break;
		default: throw new Error("Unrecognized file output argument: " + fileOutput);
	}

	// Step 7: Metadata Purging
	for (const f of files) {
		delete f.$include_epochs
	}
	if (project.model && typeof project.model === 'object') {
		for (const m of Object.values(project.model)) {
			if (m && typeof m === 'object') delete m.$container_sources
		}
	}
	if (!strings) {
		xf.dropStrings(project)
	}
	if (!legacyFileMetadata) {
		xf.dropFileAdditional(project)
	}
	if (!indexRefinementsExtensions) {
		delete project.indexRefinementsExtensions
	}

	if (validationMode) {
		const topErrorCount = project.error ? 1 : 0
		const projectErrorsCount = Array.isArray(project.errors) ? project.errors.length : 0
		const totalErrors = topErrorCount + projectErrorsCount

		const summaryInfo = {
			message: `Validation completed: ${files.length} file(s) processed, ${totalErrors} error(s) found.`,
			filesCount: files.length,
			errorsCount: totalErrors,
			type: 'summary'
		}

		if (!project.info) {
			project.info = []
		}
		project.info.push(summaryInfo)

		const allowedTopKeys = new Set(['error', 'errors', 'info', 'file'])
		for (const key of Object.keys(project)) {
			if (!allowedTopKeys.has(key)) {
				delete project[key]
			}
		}

		if (project.file) {
			if (fileOutput === 'by-type') {
				for (const typeKey of Object.keys(project.file)) {
					const category = project.file[typeKey]
					if (category && typeof category === 'object') {
						for (const fileKey of Object.keys(category)) {
							category[fileKey] = pruneFileObj(category[fileKey])
						}
					}
				}
			} else {
				for (const fileKey of Object.keys(project.file)) {
					project.file[fileKey] = pruneFileObj(project.file[fileKey])
				}
			}
		}
	}

	if (cache) {
		cache.saveDiskCache()
	}

	const durationMs = performance.now() - startTime
	if (durationMs > 200 && !options.cacheDir) {
		if (!project.info) {
			project.info = []
		}
		project.info.push({
			type: "hint",
			message: `Parsing took ${Math.round(durationMs)}ms. Consider enabling on-disk caching via --cache-dir=<path> to speed up repeated runs.`
		})
	}

	return project
}

function pruneFileObj(fObj) {
	if (!fObj || typeof fObj !== 'object') return {}
	const pruned = {}
	if (fObj.$error) pruned.error = normalizeError(fObj.$error, fObj)
	const errs = collectErrorsFromObj(fObj)
	if (errs.length > 0) pruned.errors = errs.map(e => normalizeError(e, fObj))
	if (Array.isArray(fObj.$info) && fObj.$info.length > 0) pruned.info = fObj.$info
	return pruned
}

function collectErrorsFromObj(obj, acc = [], visited = new Set()) {
	if (!obj || typeof obj !== 'object' || visited.has(obj)) return acc
	visited.add(obj)
	if (Array.isArray(obj.$errors)) {
		for (const err of obj.$errors) {
			if (!acc.includes(err)) {
				acc.push(err)
			}
		}
	}
	if (Array.isArray(obj)) {
		for (const item of obj) {
			collectErrorsFromObj(item, acc, visited)
		}
	} else {
		for (const k of Object.keys(obj)) {
			if (isMetaKey(k)) continue
			if (typeof obj[k] === 'object' && obj[k] !== null) {
				collectErrorsFromObj(obj[k], acc, visited)
			}
		}
	}
	return acc
}

function isRootManifestPath(filePath) {
	return /^(\.\/)?\.?manifest\.lkml$/i.test(filePath || '')
}

function isManifestScopePath(filePath) {
	return /^(\.\/)?(imported_projects\/[^/]+\/)?\.?manifest\.lkml$/i.test(filePath || '')
}

function isYamlLookmlPath(filePath) {
	return /\.lookml$/i.test(filePath || '')
}

function getFileType(filePath) {
	if (!filePath) return undefined
	const match = path.basename(filePath).match(/\.?([-_a-zA-Z0-9]+)(\.lkml|\.lookml)?$/i)
	return match ? match[1] : undefined
}

function getFileRel(filePath) {
	if (!filePath) return undefined
	return filePath.replace(/\.?([-_a-zA-Z0-9]+)(\.lkml|\.lookml)?$/i, '')
}


module.exports = lookmlParser_parseFiles
module.exports.parseFilesRaw = lookmlParser_parseFilesRaw
