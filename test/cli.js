const TestRunner = require('test-runner')
const runner = new TestRunner()
const pathLib = require('path')
const { parseCliArgs } = require('../lib/cli/flags.js')
const cli = require('../lib/cli')

console.log("\n### CLI flags & adapters ###")

runner.test("parseCliArgs defaults: strings=false, legacyFileMetadata=false, modelAssembly=true, extensions=true", () => {
	const parsed = parseCliArgs(['node', 'cli.js', '-i', 'foo.lkml'])
	const opts = parsed.parseFilesOptions
	if (opts.strings !== false) throw new Error(`Expected strings=false in CLI default, got ${opts.strings}`)
	if (opts.legacyFileMetadata !== false) throw new Error(`Expected legacyFileMetadata=false in CLI default, got ${opts.legacyFileMetadata}`)
	if (opts.modelAssembly !== true) throw new Error(`Expected modelAssembly=true in CLI default, got ${opts.modelAssembly}`)
	if (opts.extensions !== true) throw new Error(`Expected extensions=true in CLI default, got ${opts.extensions}`)
	if (opts.positions !== false) throw new Error(`Expected positions=false in CLI default, got ${opts.positions}`)
	if (opts.ast !== false) throw new Error(`Expected ast=false in CLI default, got ${opts.ast}`)
	if (opts.indexRefinementsExtensions !== false) throw new Error(`Expected indexRefinementsExtensions=false in CLI default, got ${opts.indexRefinementsExtensions}`)
	return "ok"
})

runner.test("parseCliArgs short flags -s, -f, -p, -a enable positive feature flags", () => {
	const parsed = parseCliArgs(['node', 'cli.js', '-i', 'foo.lkml', '-s', '-f', '-p', '-a'])
	const opts = parsed.parseFilesOptions
	if (opts.strings !== true) throw new Error("Expected strings=true with -s")
	if (opts.legacyFileMetadata !== true) throw new Error("Expected legacyFileMetadata=true with -f")
	if (opts.positions !== true) throw new Error("Expected positions=true with -p")
	if (opts.ast !== true) throw new Error("Expected ast=true with -a")
	return "ok"
})

runner.test("parseCliArgs handles legacy string combinations in -x sxf", () => {
	const parsed = parseCliArgs(['node', 'cli.js', '-i', 'foo.lkml', '-x', 'sxf'])
	const opts = parsed.parseFilesOptions
	if (opts.strings !== true) throw new Error("Expected strings=true from -x sxf")
	if (opts.legacyFileMetadata !== true) throw new Error("Expected legacyFileMetadata=true from -x sxf")
	if (opts.extensions !== true) throw new Error("Expected extensions=true from -x sxf")
	return "ok"
})

runner.test("cli.run parses files with CLI defaults (omitting $strings and legacy file metadata)", async () => {
	const testPath = pathLib.join(__dirname, '../test-projects/001-simple-model/*.lkml')
	const result = await cli.run(['node', 'cli.js', '-i', testPath], { console: [] })
	if (!result.file) throw new Error("Expected project.file in result")
	for (const [key, fileObj] of Object.entries(result.file)) {
		if (fileObj.$strings !== undefined) throw new Error(`Expected $strings to be undefined on ${key}`)
		if (fileObj.$file_rel !== undefined) throw new Error(`Expected $file_rel to be undefined on ${key}`)
		if (!fileObj.$file_path) throw new Error(`Expected $file_path to be preserved on ${key}`)
	}
	return "ok"
})

runner.test("cli.run with -s and -f includes $strings and legacy file metadata", async () => {
	const testPath = pathLib.join(__dirname, '../test-projects/001-simple-model/*.lkml')
	const result = await cli.run(['node', 'cli.js', '-i', testPath, '-s', '-f'], { console: [] })
	if (!result.file) throw new Error("Expected project.file in result")
	for (const [key, fileObj] of Object.entries(result.file)) {
		if (!fileObj.$strings) throw new Error(`Expected $strings to be present on ${key}`)
		if (!fileObj.$file_rel) throw new Error(`Expected $file_rel to be present on ${key}`)
		if (!fileObj.$file_name) throw new Error(`Expected $file_name to be present on ${key}`)
		if (!fileObj.$file_type) throw new Error(`Expected $file_type to be present on ${key}`)
		if (!fileObj.$file_path) throw new Error(`Expected $file_path to be present on ${key}`)
	}
	return "ok"
})

runner.test("parseCliArgs detects --validation-mode flag", () => {
	const parsed = parseCliArgs(['node', 'cli.js', '-i', 'foo.lkml', '--validation-mode'])
	if (parsed.parseFilesOptions.validationMode !== true) throw new Error("Expected validationMode=true for --validation-mode")
	return "ok"
})

runner.test("cli.run with --validation-mode outputs validation mode summary and restricted keys", async () => {
	const testPath = pathLib.join(__dirname, '../test-projects/001-simple-model/*.lkml')
	const result = await cli.run(['node', 'cli.js', '-i', testPath, '--validation-mode'], { console: [] })
	if (result.model !== undefined) throw new Error("Expected result.model to be undefined in CLI validation mode")
	if (!result.info || !result.info.some(i => i.type === 'summary')) {
		throw new Error("Expected summary in result.info")
	}
	for (const [key, fileObj] of Object.entries(result.file)) {
		if (Object.keys(fileObj).length !== 0) throw new Error(`Expected empty file obj for clean file, got ${JSON.stringify(fileObj)}`)
	}
	return "ok"
})

runner.test("parseCliArgs detects --index-refinements-extensions flag", () => {
	const parsed = parseCliArgs(['node', 'cli.js', '-i', 'foo.lkml', '--index-refinements-extensions'])
	if (parsed.parseFilesOptions.indexRefinementsExtensions !== true) throw new Error("Expected indexRefinementsExtensions=true")
	return "ok"
})

runner.test("CustomConsole normalizes array, object, boolean and default configs", () => {
	const CustomConsole = require('../lib/common/custom-console.js')
	let logCalled = false
	const custom = new CustomConsole({ log: () => { logCalled = true } })
	custom.log("test")
	if (!logCalled) throw new Error("Expected custom.log to be called")
	custom.warn("silent")
	custom.error("silent")

	const silent = new CustomConsole([])
	silent.log("silent")
	silent.warn("silent")
	silent.error("silent")

	const falseConsole = new CustomConsole(false)
	falseConsole.log("silent")

	const defaultCon = new CustomConsole()
	if (typeof defaultCon.log !== 'function' || typeof defaultCon.warn !== 'function' || typeof defaultCon.error !== 'function') {
		throw new Error("Expected all methods on default CustomConsole")
	}
	return "ok"
})

runner.test("parseCliArgs detects --git-ref flag", () => {
	const { parseCliArgs } = require('../lib/cli/flags.js')
	const res1 = parseCliArgs(['lookml-parser', '--git-ref=HEAD'])
	if (res1.parseFilesOptions.gitRef !== 'HEAD') {
		throw new Error(`Expected gitRef 'HEAD', got ${res1.parseFilesOptions.gitRef}`)
	}
	const res2 = parseCliArgs(['lookml-parser', '--git-ref', 'main'])
	if (res2.parseFilesOptions.gitRef !== 'main') {
		throw new Error(`Expected gitRef 'main', got ${res2.parseFilesOptions.gitRef}`)
	}
	return "ok"
})

runner.test("cli.run with --git-ref parses repository at git revision", async () => {
	const cli = require('../lib/cli')
	let output = ''
	const customConsole = {
		log: msg => { output += msg + '\n' },
		warn: () => {},
		error: () => {}
	}
	await cli.run(
		['lookml-parser', '--git-ref=HEAD', 'test-projects/001-simple-model/simple.model.lkml'],
		{ console: customConsole }
	)
	if (!output || !output.includes('simple')) {
		throw new Error("Expected CLI output to include model name 'simple' when parsed with --git-ref")
	}
	return "ok"
})

runner.test("parseCliArgs detects caching flags: --cache-dir and --cache-max-mb", () => {
	const { parseCliArgs } = require('../lib/cli/flags.js')
	const resDefault = parseCliArgs(['lookml-parser', 'foo.lkml'])
	if (resDefault.parseFilesOptions.cache !== false) throw new Error("Expected cache: false by default in CLI")
	if (resDefault.parseFilesOptions.cacheDir !== null) throw new Error("Expected cacheDir: null by default in CLI")
	if (resDefault.parseFilesOptions.cacheMaxMb !== 20) throw new Error("Expected cacheMaxMb: 20 by default")

	const resConfigured = parseCliArgs(['lookml-parser', '--cache-dir=.cache', '--cache-max-mb=50'])
	if (resConfigured.parseFilesOptions.cache !== true) throw new Error("Expected cache: true when --cache-dir is passed")
	if (resConfigured.parseFilesOptions.cacheDir !== '.cache') throw new Error(`Expected cacheDir '.cache', got ${resConfigured.parseFilesOptions.cacheDir}`)
	if (resConfigured.parseFilesOptions.cacheMaxMb !== 50) throw new Error(`Expected cacheMaxMb 50, got ${resConfigured.parseFilesOptions.cacheMaxMb}`)

	return "ok"
})

runner.test("parseCliArgs detects --no-inclusion-metadata flag", () => {
	const { parseCliArgs } = require('../lib/cli/flags.js')
	const resDefault = parseCliArgs(['lookml-parser', 'foo.lkml'])
	if (resDefault.parseFilesOptions.inclusionMetadata !== true) {
		throw new Error("Expected inclusionMetadata: true by default in CLI")
	}
	const resDisabled = parseCliArgs(['lookml-parser', '--no-inclusion-metadata', 'foo.lkml'])
	if (resDisabled.parseFilesOptions.inclusionMetadata !== false) {
		throw new Error("Expected inclusionMetadata: false when --no-inclusion-metadata is passed")
	}
	const resValidation = parseCliArgs(['lookml-parser', '--validation-mode', 'foo.lkml'])
	if (resValidation.parseFilesOptions.inclusionMetadata !== false) {
		throw new Error("Expected inclusionMetadata: false by default with --validation-mode")
	}
	return "ok"
})

runner.test("cli.run writes and uses disk cache when --cache-dir is passed", async () => {
	const fs = require('fs')
	const cli = require('../lib/cli')
	const tmpCacheDir = pathLib.join(__dirname, 'tmp_cli_cache')
	if (fs.existsSync(tmpCacheDir)) fs.rmSync(tmpCacheDir, { recursive: true, force: true })

	try {
		let output = ''
		const customConsole = {
			log: msg => { output += msg + '\n' },
			warn: () => {},
			error: () => {}
		}
		const testFile = 'test-projects/001-simple-model/simple.model.lkml'
		await cli.run(
			['lookml-parser', `--cache-dir=${tmpCacheDir}`, testFile],
			{ console: customConsole }
		)

		const cacheFile = pathLib.join(tmpCacheDir, 'cache.json')
		if (!fs.existsSync(cacheFile)) {
			throw new Error("Expected cache.json to be created in cache-dir")
		}
		const cacheContent = JSON.parse(fs.readFileSync(cacheFile, 'utf8'))
		if (!cacheContent.entries || Object.keys(cacheContent.entries).length === 0) {
			throw new Error("Expected cache entries in cache.json")
		}
	} finally {
		if (fs.existsSync(tmpCacheDir)) fs.rmSync(tmpCacheDir, { recursive: true, force: true })
	}
	return "ok"
})



