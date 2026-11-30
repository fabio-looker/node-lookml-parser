include: "base.view.lkml"

view: +target {
  dimension: winner {
    sql: 'stmt_1_child' ;;
  }
}
