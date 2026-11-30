include: "base.view.lkml"

view: +target {
  dimension: winner {
    sql: 'order_b' ;;
  }
}
