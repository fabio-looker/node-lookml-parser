connection: "default_bigquery_connection"

view: base_final {
  final: yes
  sql_table_name: raw.base_final ;;

  dimension: id {
    type: number
    sql: ${TABLE}.id ;;
  }
}

view: +base_final {
  sql_table_name: refined.base_final ;;
}

explore: base_final {}
