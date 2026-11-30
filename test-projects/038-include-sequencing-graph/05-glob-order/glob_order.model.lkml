connection: "default_bigquery_connection"

include: "base.view.lkml"
include: "order_*.view.lkml"

explore: target {}
