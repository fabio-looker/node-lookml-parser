include: "orders.view.lkml"

view: orders_child {
  extends: [orders]
  sql_table_name: child.table ;;
}

view: +orders_child {
  label: "Child Refined"
}
