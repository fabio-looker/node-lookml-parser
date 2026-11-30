include: "base.view.lkml"

view: +target {
  dimension: winner {
    sql: 'addon_child_after' ;;
  }
}
