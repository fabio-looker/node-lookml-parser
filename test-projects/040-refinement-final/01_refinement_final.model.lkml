connection: "default_bigquery_connection"

view: orders {
  sql_table_name: raw.orders ;;

  dimension: id {
    type: number
    sql: ${TABLE}.id ;;
  }
}

view: +orders {
  final: yes
  sql_table_name: a.final ;;
}

view: +orders {
  sql_table_name: b.later ;;
}

explore: orders {}
