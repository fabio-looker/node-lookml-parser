connection: "default_bigquery_connection"

include: "base.view.lkml"

view: +target {
  dimension: winner {
    sql: 'model_before_inc' ;;
  }
}

include: "other_after.view.lkml"

explore: target {}
