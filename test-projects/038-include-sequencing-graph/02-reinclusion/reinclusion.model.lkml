connection: "default_bigquery_connection"

include: "base.view.lkml"
include: "reinc_a.view.lkml"
include: "mid.view.lkml"
include: "reinc_b.view.lkml"

explore: target {}
