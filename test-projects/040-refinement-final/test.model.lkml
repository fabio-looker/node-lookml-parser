connection: "default_bigquery_connection"

include: "orders.view.lkml"
include: "r_final.view.lkml"
include: "r_later.view.lkml"
include: "orders_child.view.lkml"
include: "base_final.view.lkml"

explore: orders {}

explore: orders_child {}

explore: base_final {}
