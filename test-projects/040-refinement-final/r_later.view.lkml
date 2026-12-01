include: "orders.view.lkml"

view: +orders {
  sql_table_name: b.later ;;
}
