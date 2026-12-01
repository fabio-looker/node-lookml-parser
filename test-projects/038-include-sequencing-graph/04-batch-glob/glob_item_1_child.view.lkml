include: "base.view.lkml"

view: +target {
  dimension: winner {
    sql: 'glob_item_1_child' ;;
  }
}
