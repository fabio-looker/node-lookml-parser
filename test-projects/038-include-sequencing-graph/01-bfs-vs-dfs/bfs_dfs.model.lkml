connection: "default_bigquery_connection"

include: "base.view.lkml"
include: "a.view.lkml"
include: "b.view.lkml"

explore: target {}
