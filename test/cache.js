const TestRunner = require('test-runner')
const runner = new TestRunner()
const path = require('path')
const fs = require('fs')
const lookmlParser = require('../index.js')
const { FileCache, hashContent, isCacheableError } = require('../lib/cache')

console.log("\n### file-level caching ###")

runner.test("FileCache initializes and manages in-memory entries", () => {
	const cache = new FileCache()
	if (!cache.enabled) throw new Error("Expected cache to be enabled by default")

	const filePath = "views/users.view.lkml"
	const stat = { size: 100, mtimeMs: 123456 }
	const content = "view: users { dimension: id {} }"
	const sha = hashContent(content)
	const parsed = { view: { users: { dimension: { id: {} } } } }

	cache.set(filePath, { stat, contentHash: sha, parsed })

	// Fast key lookup
	const hitFast = cache.get(filePath, stat)
	if (!hitFast || !hitFast.view || !hitFast.view.users) {
		throw new Error("Expected fast cache hit with stat")
	}

	// Full key lookup (fallback when mtime changes)
	const modifiedStat = { size: 100, mtimeMs: 999999 }
	const hitFull = cache.getByHash(filePath, sha, modifiedStat)
	if (!hitFull || !hitFull.view || !hitFull.view.users) {
		throw new Error("Expected full cache hit with content hash")
	}

	// Subsequent fast key lookup should now hit because modifiedStat was indexed
	const hitNewFast = cache.get(filePath, modifiedStat)
	if (!hitNewFast) {
		throw new Error("Expected fast key to be updated after fallback hit")
	}

	return "ok"
})

runner.test("FileCache ignores non-deterministic errors but caches SyntaxErrors", () => {
	const syntaxErr = { name: 'SyntaxError', message: 'Unexpected token', line: 10, column: 5 }
	const sysErr = new Error("EACCES: permission denied")

	if (!isCacheableError(syntaxErr)) throw new Error("Expected SyntaxError to be cacheable")
	if (isCacheableError(sysErr)) throw new Error("Expected generic error not to be cacheable")

	return "ok"
})

runner.test("FileCache persists to and restores from disk", () => {
	const tmpDir = path.join(__dirname, 'tmp_disk_cache')
	if (fs.existsSync(tmpDir)) fs.rmSync(tmpDir, { recursive: true, force: true })

	try {
		const cache1 = new FileCache({ cacheDir: tmpDir })
		const filePath = "views/orders.view.lkml"
		const stat = { size: 250, mtimeMs: 55555 }
		const sha = hashContent("view: orders {}")
		const parsed = { view: { orders: {} } }

		cache1.set(filePath, { stat, contentHash: sha, parsed })
		cache1.saveDiskCache()

		const cacheFile = path.join(tmpDir, 'cache.json')
		if (!fs.existsSync(cacheFile)) throw new Error("Expected cache.json on disk")

		// Load into a new cache instance pointing to same directory
		const cache2 = new FileCache({ cacheDir: tmpDir })
		const hit = cache2.get(filePath, stat)
		if (!hit || !hit.view || !hit.view.orders) {
			throw new Error("Expected cached result to be restored from disk")
		}
	} finally {
		if (fs.existsSync(tmpDir)) fs.rmSync(tmpDir, { recursive: true, force: true })
	}

	return "ok"
})

runner.test("FileCache evicts oldest entries using size-capped low-watermark LRU", () => {
	const cache = new FileCache({ cacheMaxMb: 0.0001 }) // very small ceiling (~100 bytes)
	cache.clear()

	// Insert 10 entries of ~300 bytes each
	for (let i = 0; i < 10; i++) {
		const fp = `file_${i}.view.lkml`
		const content = `view: v_${i} { dimension: d_${i} { sql: \${TABLE}.d_${i} ;; } }`
		const sha = hashContent(content)
		const parsed = { view: { [`v_${i}`]: { dimension: { [`d_${i}`]: {} } } } }
		cache.set(fp, { contentHash: sha, parsed })
	}

	const initialCount = cache.store.size
	if (initialCount < 8) throw new Error(`Expected at least 8 entries before eviction, got ${initialCount}`)

	// Trigger eviction check
	cache.evictIfNeeded()

	const prunedCount = cache.store.size
	if (prunedCount >= initialCount) {
		throw new Error(`Expected entries to be pruned, initial: ${initialCount}, pruned: ${prunedCount}`)
	}

	return "ok"
})

runner.test("FileCache deduplicates fastKey and fullKey in store and on disk", () => {
	const tmpDir = path.join(__dirname, 'tmp_disk_cache_dedup')
	if (fs.existsSync(tmpDir)) fs.rmSync(tmpDir, { recursive: true, force: true })

	try {
		const cache1 = new FileCache({ cacheDir: tmpDir })
		const filePath = "views/events.view.lkml"
		const stat1 = { size: 500, mtimeMs: 11111 }
		const sha = hashContent("view: events { dimension: id {} }")
		const parsed = { view: { events: { dimension: { id: {} } } } }

		cache1.set(filePath, { stat: stat1, contentHash: sha, parsed })

		if (cache1.store.size !== 1) {
			throw new Error(`Expected 1 entry in store, got ${cache1.store.size}`)
		}
		if (cache1.fastIndex.size !== 1) {
			throw new Error(`Expected 1 entry in fastIndex, got ${cache1.fastIndex.size}`)
		}

		// Fallback hit with new mtime updates fastIndex without duplicating store entry
		const stat2 = { size: 500, mtimeMs: 22222 }
		const hitByHash = cache1.getByHash(filePath, sha, stat2)
		if (!hitByHash || !hitByHash.view || !hitByHash.view.events) {
			throw new Error("Expected hash cache hit")
		}
		if (cache1.store.size !== 1) {
			throw new Error(`Expected store.size to remain 1 after getByHash, got ${cache1.store.size}`)
		}

		cache1.saveDiskCache()
		const onDisk = JSON.parse(fs.readFileSync(path.join(tmpDir, 'cache.json'), 'utf8'))
		if (Object.keys(onDisk.entries).length !== 1) {
			throw new Error(`Expected 1 serialized entry on disk, got ${Object.keys(onDisk.entries).length}`)
		}
		if (!onDisk.fastIndex || Object.keys(onDisk.fastIndex).length !== 2) {
			throw new Error(`Expected 2 fastIndex pointers on disk, got ${onDisk.fastIndex ? Object.keys(onDisk.fastIndex).length : 0}`)
		}

		const cache2 = new FileCache({ cacheDir: tmpDir })
		if (!cache2.get(filePath, stat2)) {
			throw new Error("Expected restored cache to hit updated stat2 fastKey")
		}
		if (!cache2.getByHash(filePath, sha)) {
			throw new Error("Expected restored cache to hit fullKey")
		}
	} finally {
		if (fs.existsSync(tmpDir)) fs.rmSync(tmpDir, { recursive: true, force: true })
	}

	return "ok"
})

runner.test("FileCache preserves recent entries when totalBytes greatly exceeds maxBytes (>6x target)", () => {
	const tmpDir = path.join(__dirname, 'tmp_disk_cache_overshoot')
	if (fs.existsSync(tmpDir)) fs.rmSync(tmpDir, { recursive: true, force: true })

	try {
		// maxBytes = 10 KB, targetBytes = 7.5 KB
		const cacheMaxMb = 10 / 1024
		const cache = new FileCache({ cacheDir: tmpDir, cacheMaxMb })

		// Insert 100 entries of ~1 KB each (~100 KB total, > 13x targetBytes)
		const payload = "x".repeat(950)
		for (let i = 0; i < 100; i++) {
			const fp = `views/v_${i}.view.lkml`
			const stat = { size: 1000, mtimeMs: 1000 + i }
			const sha = hashContent(`content_${i}`)
			cache.set(fp, { stat, contentHash: sha, parsed: { view: { [`v_${i}`]: { sql: payload } } } })
		}

		cache.saveDiskCache()

		// Should NOT wipe the cache; should retain ~7 most recent entries (~7 KB <= 7.5 KB)
		if (cache.store.size === 0) {
			throw new Error("Cache was completely wiped on large overshoot")
		}
		if (cache.store.size < 5 || cache.store.size > 8) {
			throw new Error(`Expected ~7 surviving entries, got ${cache.store.size}`)
		}
		if (cache.totalBytes > cacheMaxMb * 1024 * 1024 * 0.75) {
			throw new Error(`Expected totalBytes <= targetBytes, got ${cache.totalBytes}`)
		}
		if (cache.fastIndex.size !== cache.store.size) {
			throw new Error(`Expected fastIndex to be pruned to match store (${cache.store.size}), got ${cache.fastIndex.size}`)
		}

		// Most recent entry must survive, oldest must be evicted
		if (!cache.get("views/v_99.view.lkml", { size: 1000, mtimeMs: 1099 })) {
			throw new Error("Expected most recent entry v_99 to survive eviction")
		}
		if (cache.get("views/v_0.view.lkml", { size: 1000, mtimeMs: 1000 })) {
			throw new Error("Expected oldest entry v_0 to be evicted")
		}
	} finally {
		if (fs.existsSync(tmpDir)) fs.rmSync(tmpDir, { recursive: true, force: true })
	}

	return "ok"
})

runner.test("FileCache handles uneven entry sizes and fast-lookup LRU promotion", () => {
	// maxBytes = 8 KB, targetBytes = 6 KB
	const cacheMaxMb = 8 / 1024
	const cache = new FileCache({ cacheMaxMb })
	cache.clear()

	// Insert an old small entry, then a huge entry, then several small entries
	const stat0 = { size: 100, mtimeMs: 1 }
	cache.set("views/keep_me.view.lkml", {
		stat: stat0,
		contentHash: hashContent("keep_me"),
		parsed: { view: { keep_me: { sql: "a".repeat(500) } } }
	})

	cache.set("views/huge_old.view.lkml", {
		stat: { size: 6000, mtimeMs: 2 },
		contentHash: hashContent("huge_old"),
		parsed: { view: { huge_old: { sql: "b".repeat(5500) } } }
	})

	for (let i = 0; i < 6; i++) {
		cache.set(`views/recent_${i}.view.lkml`, {
			stat: { size: 800, mtimeMs: 10 + i },
			contentHash: hashContent(`recent_${i}`),
			parsed: { view: { [`recent_${i}`]: { sql: "c".repeat(700) } } }
		})
	}

	// Touch keep_me via fast lookup so it moves to MRU tail
	if (!cache.get("views/keep_me.view.lkml", stat0)) {
		throw new Error("Expected fast lookup hit for keep_me before eviction")
	}

	cache.evictIfNeeded()

	// huge_old was oldest untouched -> evicted; keep_me was promoted -> preserved
	if (cache.get("views/huge_old.view.lkml", { size: 6000, mtimeMs: 2 })) {
		throw new Error("Expected huge_old to be evicted")
	}
	if (!cache.get("views/keep_me.view.lkml", stat0)) {
		throw new Error("Expected keep_me to be preserved after fast-lookup LRU promotion")
	}
	if (cache.totalBytes > cacheMaxMb * 1024 * 1024 * 0.75) {
		throw new Error(`Expected totalBytes <= targetBytes, got ${cache.totalBytes}`)
	}

	return "ok"
})

runner.test("FileCache migrates legacy cache.json without fastIndex", () => {
	const tmpDir = path.join(__dirname, 'tmp_disk_cache_legacy')
	if (fs.existsSync(tmpDir)) fs.rmSync(tmpDir, { recursive: true, force: true })

	try {
		fs.mkdirSync(tmpDir, { recursive: true })
		const probe = new FileCache({ cacheDir: tmpDir })
		const fp = "views/legacy.view.lkml"
		const stat = { size: 123, mtimeMs: 456789 }
		const sha = hashContent("view: legacy {}")
		const fullKey = `${fp}:${sha}:${probe.fingerprint}`
		const fastKey = `${fp}:${stat.size}:${stat.mtimeMs}:${probe.fingerprint}`
		const entry = {
			fullCacheKey: fullKey,
			fastCacheKey: fastKey,
			lastAccessed: Date.now(),
			sizeBytes: 64,
			parsed: { view: { legacy: {} } }
		}

		// Write legacy format with duplicate entries under both fullKey and fastKey
		fs.writeFileSync(path.join(tmpDir, 'cache.json'), JSON.stringify({
			version: "10.0.0",
			savedAt: Date.now(),
			entries: {
				[fullKey]: entry,
				[fastKey]: entry
			}
		}), 'utf8')

		const migrated = new FileCache({ cacheDir: tmpDir })
		if (migrated.store.size !== 1) {
			throw new Error(`Expected legacy migration to deduplicate to 1 entry, got ${migrated.store.size}`)
		}
		if (!migrated.get(fp, stat)) {
			throw new Error("Expected fast lookup to work after legacy migration")
		}
		if (!migrated.getByHash(fp, sha)) {
			throw new Error("Expected hash lookup to work after legacy migration")
		}
	} finally {
		if (fs.existsSync(tmpDir)) fs.rmSync(tmpDir, { recursive: true, force: true })
	}

	return "ok"
})

runner.test("parseFiles uses cache across repeated invocations", async () => {
	const testFile = "test-projects/001-simple-model/*.lkml"

	// First run
	const res1 = await lookmlParser.parseFiles({
		input: testFile,
		cache: true
	})
	if (!res1.file || !res1.model) throw new Error("Expected project.file and project.model in res1")

	// Second run (hits in-memory cache)
	const res2 = await lookmlParser.parseFiles({
		input: testFile,
		cache: true
	})
	if (!res2.file || !res2.model) throw new Error("Expected project.file and project.model in res2")
	if (Object.keys(res1.file).length !== Object.keys(res2.file).length) {
		throw new Error("Mismatched file count between cold and cached runs")
	}

	return "ok"
})

runner.test("parseFiles separates caches by options fingerprint", async () => {
	const testFile = "test-projects/001-simple-model/simple.model.lkml"

	// Run with strings: false
	const resNoStrings = await lookmlParser.parseFiles({
		input: testFile,
		strings: false
	})
	const fileNoStrings = Object.values(resNoStrings.file)[0]
	if (fileNoStrings.$strings !== undefined) {
		throw new Error("Expected $strings to be undefined when strings: false")
	}

	// Run with strings: true
	const resWithStrings = await lookmlParser.parseFiles({
		input: testFile,
		strings: true
	})
	const fileWithStrings = Object.values(resWithStrings.file)[0]
	if (!fileWithStrings.$strings) {
		throw new Error("Expected $strings to be present when strings: true")
	}

	return "ok"
})

runner.test("parseFiles with cache: false bypasses in-memory caching", async () => {
	const testFile = "test-projects/001-simple-model/simple.model.lkml"
	const res = await lookmlParser.parseFiles({
		input: testFile,
		cache: false
	})
	if (!res.file) throw new Error("Expected project.file in result")
	return "ok"
})

