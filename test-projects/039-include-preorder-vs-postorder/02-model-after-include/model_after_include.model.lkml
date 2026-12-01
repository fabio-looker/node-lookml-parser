connection: "default_bigquery_connection"

include: "base.view.lkml"
include: "other.view.lkml"

view: +target {
  dimension: winner {
    sql: 'model' ;;
  }
}

explore: target {}
