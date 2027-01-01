const minimist = require('minimist')

function parseCliArgs(args) {
	const argv = Array.isArray(args) ? args : process.argv
	const cliArgs = minimist(argv.slice(
		argv[0] == "lookml-parser" ? 1 : 2
	))

	// Handle legacy -x / --transform flag if string is passed (e.g. -x sxf)
	const transformStr = typeof cliArgs.transform === 'string' ? cliArgs.transform : (typeof cliArgs.x === 'string' ? cliArgs.x : null)

	let strings = Boolean(cliArgs.strings || cliArgs.s)
	let legacyFileMetadata = Boolean(cliArgs['legacy-file-metadata'] || (typeof cliArgs.f === 'boolean' && cliArgs.f))
	let modelAssembly = cliArgs.models !== undefined ? Boolean(cliArgs.models) : (cliArgs.m !== undefined ? Boolean(cliArgs.m) : true)
	let extensions = cliArgs.extensions !== undefined ? Boolean(cliArgs.extensions) : (typeof cliArgs.x === 'boolean' ? cliArgs.x : true)
	let positions = Boolean(cliArgs.positions || cliArgs.p)
	let ast = Boolean(cliArgs.ast || cliArgs.a)
	let indexRefinementsExtensions = Boolean(cliArgs['index-refinements-extensions'])
	let constants = cliArgs.constants !== undefined ? Boolean(cliArgs.constants) : (cliArgs['apply-constants'] !== undefined ? Boolean(cliArgs['apply-constants']) : true)
	let validationMode = Boolean(cliArgs['validation-mode'] || cliArgs.validationMode)
	let inclusionMetadata = cliArgs['inclusion-metadata'] !== undefined ? Boolean(cliArgs['inclusion-metadata']) : (cliArgs.inclusionMetadata !== undefined ? Boolean(cliArgs.inclusionMetadata) : !validationMode)

	if (transformStr !== null) {
		for (const char of transformStr.split('')) {
			if (char === 's') strings = true
			if (char === 'f') legacyFileMetadata = true
			if (char === 'x') extensions = true
			if (char === 'm') modelAssembly = true
			if (char === 'p') positions = true
			if (char === 'a') ast = true
		}
	}

	const fileOutput = cliArgs['file-output'] || (typeof cliArgs.f === 'string' ? cliArgs.f : 'by-name')
	const input = cliArgs.input || cliArgs.i
	const gitRef = cliArgs['git-ref'] || cliArgs.gitRef || null
	const conditionalCommentString = cliArgs['conditional-comment'] || cliArgs.c
	const interactive = Boolean(cliArgs.interactive)
	const whitespace = cliArgs.whitespace
	const trace = (cliArgs.trace || cliArgs.t || '').split(",").filter(Boolean).reduce((idx, x) => ({ ...idx, [x]: true }), {})

	const cacheDir = cliArgs['cache-dir'] || cliArgs.cacheDir || null
	const cache = Boolean(cacheDir)
	const cacheMaxMb = cliArgs['cache-max-mb'] !== undefined ? Number(cliArgs['cache-max-mb']) : (cliArgs.cacheMaxMb !== undefined ? Number(cliArgs.cacheMaxMb) : 20)

	return {
		parseFilesOptions: {
			input,
			gitRef,
			conditionalCommentString,
			fileOutput,
			modelAssembly,
			extensions,
			strings,
			legacyFileMetadata,
			positions,
			ast,
			indexRefinementsExtensions,
			constants,
			inclusionMetadata,
			validationMode,
			cache,
			cacheDir,
			cacheMaxMb,
			trace
		},
		interactive,
		whitespace,
		cliArgs
	}
}

module.exports = {
	parseCliArgs
}
