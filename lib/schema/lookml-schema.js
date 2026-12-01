/** LookML Property Schema Registry
 * Maps LookML parent scopes and property keys to their metadata:
 * - cardinality: 'singular' | 'singular_permissive' | 'repeated'
 * - type: 'string' | 'boolean' | 'number' | 'list' | 'object' | 'array'
 * - required: boolean
 * - extension: 'replace' | 'special' (optional override or advisory marker for extension/refinement merge behavior)
 */

const LOOKML_SCHEMA = {
	model: {
		connection: { type: 'string', cardinality: 'singular' },
		label: { type: 'string', cardinality: 'singular' },
		fiscal_month_offset: { type: 'number', cardinality: 'singular' },
		week_start_day: { type: 'string', cardinality: 'singular' },
		case_sensitive: { type: 'boolean', cardinality: 'singular' },
		persist_for: { type: 'string', cardinality: 'singular' },
		persist_with: { type: 'string', cardinality: 'singular' },
		include: { type: 'string', cardinality: 'repeated' },
		view: { type: 'object', named: true, cardinality: 'singular' },
		explore: { type: 'object', named: true, cardinality: 'singular' },
		named_value_format: { type: 'object', named: true, cardinality: 'singular' },
		map_layer: { type: 'object', named: true, cardinality: 'singular' },
		datagroup: { type: 'object', named: true, cardinality: 'singular' },
		access_grant: { type: 'object', named: true, cardinality: 'singular' },
		test: { type: 'object', named: true, cardinality: 'singular' }
	},

	explore: {
		label: { type: 'string', cardinality: 'singular' },
		description: { type: 'string', cardinality: 'singular' },
		group_label: { type: 'string', cardinality: 'singular' },
		hidden: { type: 'boolean', cardinality: 'singular' },
		from: { type: 'string', cardinality: 'singular' },
		view_name: { type: 'string', cardinality: 'singular' },
		view_label: { type: 'string', cardinality: 'singular' },
		symmetric_aggregates: { type: 'boolean', cardinality: 'singular' },
		extension: { type: 'string', cardinality: 'singular' },
		final: { type: 'boolean', cardinality: 'singular' },
		// Special-cased in apply-extensions-refinements: deduplicated-additive on '+' refinements, replaced across extensions
		extends: { type: 'list', cardinality: 'singular', extension: 'special' },
		sql_always_where: { type: 'string', cardinality: 'singular' },
		sql_always_having: { type: 'string', cardinality: 'singular' },
		sql_preamble: { type: 'string', cardinality: 'singular' },
		cancel_grouping_fields: { type: 'list', cardinality: 'singular' },
		fields: { type: 'list', cardinality: 'singular' },
		always_join: { type: 'list', cardinality: 'singular' },
		always_filter: { type: 'object', cardinality: 'singular' },
		conditionally_filter: { type: 'object', cardinality: 'singular' },
		unless: { type: 'list', cardinality: 'singular' },
		join: { type: 'object', named: true, cardinality: 'singular' },
		access_filter: { type: 'object', cardinality: 'repeated' },
		aggregate_table: { type: 'object', named: true, cardinality: 'singular' },
		query: { type: 'object', named: true, cardinality: 'singular' },
		required_access_grants: { type: 'list', cardinality: 'singular' },
		tags: { type: 'list', cardinality: 'singular' },
		case_sensitive: { type: 'boolean', cardinality: 'singular' },
		persist_for: { type: 'string', cardinality: 'singular' },
		persist_with: { type: 'string', cardinality: 'singular' },
		sql_table_name: { type: 'string', cardinality: 'singular' }
	},

	join: {
		label: { type: 'string', cardinality: 'singular' },
		description: { type: 'string', cardinality: 'singular' },
		from: { type: 'string', cardinality: 'singular' },
		view_label: { type: 'string', cardinality: 'singular' },
		type: { type: 'string', cardinality: 'singular' },
		relationship: { type: 'string', cardinality: 'singular' },
		sql_on: { type: 'string', cardinality: 'singular' },
		sql_foreign_key: { type: 'string', cardinality: 'singular' },
		foreign_key: { type: 'string', cardinality: 'singular' },
		required_joins: { type: 'list', cardinality: 'singular' },
		sql_where: { type: 'string', cardinality: 'singular' },
		outer_only: { type: 'boolean', cardinality: 'singular' },
		fields: { type: 'list', cardinality: 'singular' }
	},

	view: {
		label: { type: 'string', cardinality: 'singular' },
		description: { type: 'string', cardinality: 'singular' },
		sql_table_name: { type: 'string', cardinality: 'singular' },
		derived_table: { type: 'object', cardinality: 'singular' },
		extension: { type: 'string', cardinality: 'singular' },
		final: { type: 'boolean', cardinality: 'singular' },
		// Special-cased in apply-extensions-refinements: deduplicated-additive on '+' refinements, replaced across extensions
		extends: { type: 'list', cardinality: 'singular', extension: 'special' },
		fields: { type: 'list', cardinality: 'singular' },
		required_access_grants: { type: 'list', cardinality: 'singular' },
		dimension: { type: 'object', named: true, cardinality: 'singular' },
		measure: { type: 'object', named: true, cardinality: 'singular' },
		filter: { type: 'object', named: true, cardinality: 'singular' },
		parameter: { type: 'object', named: true, cardinality: 'singular' },
		dimension_group: { type: 'object', named: true, cardinality: 'singular' },
		set: { type: 'object', named: true, cardinality: 'singular' },
		view_label: { type: 'string', cardinality: 'singular' },
		suggestions: { type: 'boolean', cardinality: 'singular' },
		fields_hidden_by_default: { type: 'boolean', cardinality: 'singular' },
		sql_always_where: { type: 'string', cardinality: 'singular' },
		sql_always_having: { type: 'string', cardinality: 'singular' },
		hidden: { type: 'boolean', cardinality: 'singular' }
	},

	derived_table: {
		sql: { type: 'string', cardinality: 'singular' },
		sql_create: { type: 'string', cardinality: 'singular' },
		sql_trigger_value: { type: 'string', cardinality: 'singular' },
		datagroup_trigger: { type: 'string', cardinality: 'singular' },
		persist_for: { type: 'string', cardinality: 'singular' },
		distribution: { type: 'string', cardinality: 'singular' },
		distribution_style: { type: 'string', cardinality: 'singular' },
		sortkeys: { type: 'list', cardinality: 'singular' },
		indexes: { type: 'list', cardinality: 'singular' },
		cluster_by: { type: 'list', cardinality: 'singular' },
		partition_by: { type: 'string', cardinality: 'singular' },
		increment_key: { type: 'string', cardinality: 'singular' },
		increment_offset: { type: 'number', cardinality: 'singular' },
		explore_source: { type: 'object', named: true, cardinality: 'singular' },
		publish_as_db_view: { type: 'boolean', cardinality: 'singular' },
		create_process: { type: 'object', cardinality: 'singular' }
	},

	create_process: {
		sql_step: { type: 'string', cardinality: 'repeated', extension: 'replace' }
	},

	explore_source: {
		column: { type: 'object', named: true, cardinality: 'singular_permissive' },
		derived_column: { type: 'object', named: true, cardinality: 'singular_permissive' },
		bind_filters: { type: 'object', cardinality: 'repeated' },
		bind_all_filters: { type: 'boolean', cardinality: 'singular' },
		bind_service: { type: 'object', cardinality: 'repeated' },
		filters: { type: 'object', cardinality: 'repeated' },
		dev_filters: { type: 'object', cardinality: 'repeated' },
		sort: { type: 'object', cardinality: 'repeated' },
		sorts: { type: 'object', cardinality: 'repeated' },
		expression_custom_filter: { type: 'string', cardinality: 'singular' },
		limit: { type: 'string', cardinality: 'singular' },
		timezone: { type: 'string', cardinality: 'singular' }
	},

	field: {
		label: { type: 'string', cardinality: 'singular' },
		description: { type: 'string', cardinality: 'singular' },
		group_label: { type: 'string', cardinality: 'singular' },
		group_item_label: { type: 'string', cardinality: 'singular' },
		view_label: { type: 'string', cardinality: 'singular' },
		type: { type: 'string', cardinality: 'singular' },
		hidden: { type: 'boolean', cardinality: 'singular' },
		primary_key: { type: 'boolean', cardinality: 'singular' },
		datatype: { type: 'string', cardinality: 'singular' },
		sql: { type: 'string', cardinality: 'singular' },
		html: { type: 'string', cardinality: 'singular' },
		value_format_name: { type: 'string', cardinality: 'singular' },
		value_format: { type: 'string', cardinality: 'singular' },
		convert_tz: { type: 'boolean', cardinality: 'singular' },
		suggestable: { type: 'boolean', cardinality: 'singular' },
		suggest_persist_for: { type: 'string', cardinality: 'singular' },
		suggest_dimension: { type: 'string', cardinality: 'singular' },
		suggest_explore: { type: 'string', cardinality: 'singular' },
		suggestions: { type: 'list', cardinality: 'singular' },
		style: { type: 'string', cardinality: 'singular' },
		alias: { type: 'list', cardinality: 'singular' },
		timeframes: { type: 'list', cardinality: 'singular' },
		drill_fields: { type: 'list', cardinality: 'singular' },
		tags: { type: 'list', cardinality: 'singular' },
		fanout_on: { type: 'string', cardinality: 'singular' },
		allow_fill: { type: 'boolean', cardinality: 'singular' },
		precision: { type: 'number', cardinality: 'singular' },
		decimals: { type: 'number', cardinality: 'singular' },
		can_filter: { type: 'boolean', cardinality: 'singular' },
		bypass_suggest_restrictions: { type: 'boolean', cardinality: 'singular' },
		sql_distinct_key: { type: 'string', cardinality: 'singular' },
		sql_latitude: { type: 'string', cardinality: 'singular' },
		sql_longitude: { type: 'string', cardinality: 'singular' },
		percentile: { type: 'number', cardinality: 'singular' },
		link: { type: 'object', cardinality: 'repeated' },
		action: { type: 'object', cardinality: 'repeated' },
		filters: { type: 'object', cardinality: 'repeated' },
		required_access_grants: { type: 'list', cardinality: 'singular' },
		synonyms: { type: 'list', cardinality: 'singular' },
		tiers: { type: 'list', cardinality: 'singular' },
		bins: { type: 'list', cardinality: 'singular' },
		case: { type: 'object', cardinality: 'singular' },
		alpha_sort: { type: 'boolean', cardinality: 'singular' },
		allowed_value: { type: 'object', cardinality: 'repeated' },
		default_value: { type: 'string', cardinality: 'singular' },
		direction: { type: 'string', cardinality: 'singular' },
		order_by_field: { type: 'string', cardinality: 'singular' },
		label_from_parameter: { type: 'string', cardinality: 'singular' },
		map_layer_name: { type: 'string', cardinality: 'singular' },
		sql_start: { type: 'string', cardinality: 'singular' },
		sql_end: { type: 'string', cardinality: 'singular' },
		start_location_field: { type: 'string', cardinality: 'singular' },
		end_location_field: { type: 'string', cardinality: 'singular' },
		units: { type: 'string', cardinality: 'singular' },
		required_fields: { type: 'list', cardinality: 'singular' }
	},

	dimension_group: {
		type: { type: 'string', cardinality: 'singular' },
		datatype: { type: 'string', cardinality: 'singular' },
		sql: { type: 'string', cardinality: 'singular' },
		timeframes: { type: 'list', cardinality: 'singular' },
		intervals: { type: 'list', cardinality: 'singular' },
		sql_start: { type: 'string', cardinality: 'singular' },
		sql_end: { type: 'string', cardinality: 'singular' },
		convert_tz: { type: 'boolean', cardinality: 'singular' },
		label: { type: 'string', cardinality: 'singular' },
		description: { type: 'string', cardinality: 'singular' },
		group_label: { type: 'string', cardinality: 'singular' },
		group_item_label: { type: 'string', cardinality: 'singular' },
		synonyms: { type: 'list', cardinality: 'singular' },
		allow_fill: { type: 'boolean', cardinality: 'singular' },
		hidden: { type: 'boolean', cardinality: 'singular' },
		view_label: { type: 'string', cardinality: 'singular' },
		value_format: { type: 'string', cardinality: 'singular' },
		value_format_name: { type: 'string', cardinality: 'singular' },
		can_filter: { type: 'boolean', cardinality: 'singular' },
		tags: { type: 'list', cardinality: 'singular' },
		map_layer_name: { type: 'string', cardinality: 'singular' },
		bypass_suggest_restrictions: { type: 'boolean', cardinality: 'singular' },
		fanout_on: { type: 'string', cardinality: 'singular' },
		required_access_grants: { type: 'list', cardinality: 'singular' }
	},

	link: {
		label: { type: 'string', cardinality: 'singular' },
		url: { type: 'string', cardinality: 'singular', required: true },
		icon_url: { type: 'string', cardinality: 'singular' },
		map_layer_name: { type: 'string', cardinality: 'singular' }
	},

	action: {
		label: { type: 'string', cardinality: 'singular', required: true },
		url: { type: 'string', cardinality: 'singular', required: true },
		icon_url: { type: 'string', cardinality: 'singular' },
		form_url: { type: 'string', cardinality: 'singular' },
		param: { type: 'object', cardinality: 'repeated' },
		user_attribute_param: { type: 'object', cardinality: 'repeated' },
		form_param: { type: 'object', cardinality: 'repeated' }
	},

	map_layer: {
		file: { type: 'string', cardinality: 'singular' },
		url: { type: 'string', cardinality: 'singular' },
		format: { type: 'string', cardinality: 'singular' },
		feature_key: { type: 'string', cardinality: 'singular' },
		projection: { type: 'string', cardinality: 'singular' },
		property_key: { type: 'string', cardinality: 'singular' },
		property_label_key: { type: 'string', cardinality: 'singular' },
		extents_json_url: { type: 'string', cardinality: 'singular' },
		min_zoom_level: { type: 'number', cardinality: 'singular' },
		max_zoom_level: { type: 'number', cardinality: 'singular' }
	},

	named_value_format: {
		value_format: { type: 'string', cardinality: 'singular', required: true },
		strict_value_format: { type: 'boolean', cardinality: 'singular' }
	},

	manifest: {
		project_name: { type: 'string', cardinality: 'singular' },
		default_locale: { type: 'string', cardinality: 'singular' },
		primary_language: { type: 'string', cardinality: 'singular' },
		override_optional: { type: 'string', cardinality: 'singular' },
		export: { type: 'string', cardinality: 'singular' },
		constant: { type: 'object', named: true, cardinality: 'singular' },
		local_dependency: { type: 'object', cardinality: 'repeated' },
		remote_dependency: { type: 'object', named: true, cardinality: 'singular' },
		localization_settings: { type: 'object', cardinality: 'singular' },
		application: { type: 'object', named: true, cardinality: 'singular' }
	},

	constant: {
		value: { type: 'string', cardinality: 'singular', required: true },
		export: { type: 'string', cardinality: 'singular' }
	},

	local_dependency: {
		project: { type: 'string', cardinality: 'singular', required: true },
		override_constant: { type: 'object', named: true, cardinality: 'singular' }
	},

	remote_dependency: {
		url: { type: 'string', cardinality: 'singular', required: true },
		ref: { type: 'string', cardinality: 'singular', required: true },
		override_constant: { type: 'object', named: true, cardinality: 'singular' }
	},

	override_constant: {
		value: { type: 'string', cardinality: 'singular', required: true }
	},

	localization_settings: {
		default_locale: { type: 'string', cardinality: 'singular' },
		localization_level: { type: 'string', cardinality: 'singular' }
	},

	datagroup: {
		max_cache_age: { type: 'string', cardinality: 'singular' },
		sql_trigger: { type: 'string', cardinality: 'singular' },
		label: { type: 'string', cardinality: 'singular' },
		description: { type: 'string', cardinality: 'singular' }
	},

	access_grant: {
		user_attribute: { type: 'string', cardinality: 'singular', required: true },
		allowed_values: { type: 'list', cardinality: 'singular', required: true },
		required_access_grants: { type: 'list', cardinality: 'singular' }
	},

	ndt: {
		from_field: { type: 'string', cardinality: 'singular' },
		to_field: { type: 'string', cardinality: 'singular' },
		field: { type: 'string', cardinality: 'singular' },
		sql: { type: 'string', cardinality: 'singular' },
		value: { type: 'string', cardinality: 'singular' },
		sql: { type: 'string', cardinality: 'singular' },
		desc: { type: 'string', cardinality: 'singular' },
		index: { type: 'number', cardinality: 'singular' },
		limit: { type: 'string', cardinality: 'singular' },
		timezone: { type: 'string', cardinality: 'singular' },
		expression_custom_filter: { type: 'string', cardinality: 'singular' }
	},

	case: {
		when: { type: 'object', cardinality: 'repeated' },
		else: { type: 'string', cardinality: 'singular' }
	},

	when: {
		sql: { type: 'string', cardinality: 'singular', required: true },
		label: { type: 'string', cardinality: 'singular', required: true }
	},

	allowed_value: {
		label: { type: 'string', cardinality: 'singular' },
		value: { type: 'string', cardinality: 'singular', required: true }
	},

	always_filter: {
		filters: { type: 'object', cardinality: 'repeated' }
	},

	conditionally_filter: {
		filters: { type: 'object', cardinality: 'repeated' },
		unless: { type: 'list', cardinality: 'singular' }
	},

	form_param: {
		name: { type: 'string', cardinality: 'singular', required: true },
		type: { type: 'string', cardinality: 'singular' },
		label: { type: 'string', cardinality: 'singular' },
		required: { type: 'boolean', cardinality: 'singular' },
		default: { type: 'string', cardinality: 'singular' },
		description: { type: 'string', cardinality: 'singular' },
		option: { type: 'object', cardinality: 'repeated' }
	},

	option: {
		name: { type: 'string', cardinality: 'singular', required: true },
		label: { type: 'string', cardinality: 'singular' }
	},

	set: {
		fields: { type: 'list', cardinality: 'singular' }
	},

	query: {
		description: { type: 'string', cardinality: 'singular' },
		label: { type: 'string', cardinality: 'singular' },
		dimensions: { type: 'list', cardinality: 'singular' },
		measures: { type: 'list', cardinality: 'singular' },
		pivots: { type: 'list', cardinality: 'singular' },
		filters: { type: 'object', cardinality: 'repeated' },
		sorts: { type: 'object', cardinality: 'repeated' },
		limit: { type: 'number', cardinality: 'singular' },
		timezone: { type: 'string', cardinality: 'singular' }
	},

	aggregate_table: {
		query: { type: 'object', cardinality: 'singular' },
		materialization: { type: 'object', cardinality: 'singular' }
	},

	materialization: {
		datagroup_trigger: { type: 'string', cardinality: 'singular' },
		persist_for: { type: 'string', cardinality: 'singular' },
		sql_trigger_value: { type: 'string', cardinality: 'singular' },
		increment_key: { type: 'string', cardinality: 'singular' },
		increment_offset: { type: 'number', cardinality: 'singular' }
	},

	access_filter: {
		field: { type: 'string', cardinality: 'singular', required: true },
		user_attribute: { type: 'string', cardinality: 'singular', required: true }
	},

	param: {
		name: { type: 'string', cardinality: 'singular', required: true },
		value: { type: 'string', cardinality: 'singular', required: true }
	},

	user_attribute_param: {
		user_attribute: { type: 'string', cardinality: 'singular', required: true },
		name: { type: 'string', cardinality: 'singular', required: true }
	},

	test: {
		explore_source: { type: 'object', named: true, cardinality: 'singular' },
		assert: { type: 'object', named: true, cardinality: 'singular' }
	},

	assert: {
		expression: { type: 'string', cardinality: 'singular', required: true }
	},

	application: {
		label: { type: 'string', cardinality: 'singular' },
		url: { type: 'string', cardinality: 'singular' },
		file: { type: 'string', cardinality: 'singular' },
		mount_points: { type: 'object', cardinality: 'singular' },
		entitlements: { type: 'object', cardinality: 'singular' }
	},

	mount_points: {
		dashboard_vis: { type: 'boolean', cardinality: 'singular' },
		dashboard_tile: { type: 'boolean', cardinality: 'singular' },
		standalone: { type: 'boolean', cardinality: 'singular' }
	},

	entitlements: {
		local_storage: { type: 'boolean', cardinality: 'singular' },
		navigation: { type: 'boolean', cardinality: 'singular' },
		new_window: { type: 'boolean', cardinality: 'singular' },
		use_form_submit: { type: 'boolean', cardinality: 'singular' },
		use_embeds: { type: 'boolean', cardinality: 'singular' },
		use_downloads: { type: 'boolean', cardinality: 'singular' },
		use_iframes: { type: 'boolean', cardinality: 'singular' },
		use_clipboard: { type: 'boolean', cardinality: 'singular' },
		core_api_methods: { type: 'list', cardinality: 'singular' },
		external_api_urls: { type: 'list', cardinality: 'singular' },
		oauth2_urls: { type: 'list', cardinality: 'singular' },
		global_user_attributes: { type: 'list', cardinality: 'singular' },
		scoped_user_attributes: { type: 'list', cardinality: 'singular' },
		new_window_external_urls: { type: 'list', cardinality: 'singular' }
	}
}

const SCOPE_ALIASES = {
	dimension: 'field',
	measure: 'field',
	filter: 'field',
	parameter: 'field',
	column: 'ndt',
	derived_column: 'ndt',
	bind_filters: 'ndt',
	sort: 'ndt',
	filters: 'ndt',
	dev_filters: 'ndt'
}

const PROPERTY_SCOPES = new Map()
for (const [scope, props] of Object.entries(LOOKML_SCHEMA)) {
	for (const propKey of Object.keys(props)) {
		if (!PROPERTY_SCOPES.has(propKey)) {
			PROPERTY_SCOPES.set(propKey, new Set())
		}
		PROPERTY_SCOPES.get(propKey).add(scope)
	}
}

const decodeProperty = require('../common/decode-property.js')

function resolveScope(parentType) {
	if (!parentType) return null
	const cleanScope = decodeProperty(String(parentType))
	return SCOPE_ALIASES[cleanScope] || cleanScope
}

function isPropertyValidInScope(parentType, propertyKey) {
	if (!parentType || !propertyKey) return true
	const resolvedScope = resolveScope(parentType)
	if (!resolvedScope || !LOOKML_SCHEMA[resolvedScope]) return true
	const key = decodeProperty(String(propertyKey))
	const validScopes = PROPERTY_SCOPES.get(key)
	if (!validScopes) return true
	return validScopes.has(resolvedScope)
}

function getSchemaProperty(parentType, propertyKey) {
	if (!propertyKey) return null
	const key = decodeProperty(String(propertyKey))
	const resolvedScope = resolveScope(parentType)

	if (resolvedScope) {
		if (LOOKML_SCHEMA[resolvedScope] && Object.prototype.hasOwnProperty.call(LOOKML_SCHEMA[resolvedScope], key)) {
			return LOOKML_SCHEMA[resolvedScope][key]
		}
		return null
	}

	const scopes = PROPERTY_SCOPES.get(key)
	if (scopes) {
		const firstScope = scopes.values().next().value
		return LOOKML_SCHEMA[firstScope][key]
	}

	return null
}

module.exports = {
	LOOKML_SCHEMA,
	SCOPE_ALIASES,
	PROPERTY_SCOPES,
	resolveScope,
	isPropertyValidInScope,
	getSchemaProperty
}
