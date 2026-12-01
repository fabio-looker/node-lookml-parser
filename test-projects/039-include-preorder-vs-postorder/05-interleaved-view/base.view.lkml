view: target {
  derived_table: {
    sql: SELECT 1 AS id ;;
  }

  dimension: id {
    type: number
    sql: ${TABLE}.id ;;
  }

  dimension: winner_before {
    type: string
    sql: 'base' ;;
  }

  dimension: winner_after {
    type: string
    sql: 'base' ;;
  }
}
