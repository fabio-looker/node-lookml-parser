include: "base.view.lkml"

view: +target {
  dimension: winner {
    sql: 'addon_parent_before_inc' ;;
  }
}

include: "addon_child_after.view.lkml"
