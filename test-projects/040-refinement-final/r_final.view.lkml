include: "orders.view.lkml"

view: +orders {
  final: yes
  sql_table_name: a.final ;;
}
