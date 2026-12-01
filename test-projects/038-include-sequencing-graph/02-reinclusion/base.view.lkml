view: target {
  derived_table: {
    sql: SELECT 1 AS id ;;
  }

  dimension: id {
    type: number
    sql: ${TABLE}.id ;;
  }

  dimension: winner {
    type: string
    sql: 'base' ;;
  }
}
