include: "base.view.lkml"
include: "addon_child.view.lkml"

view: +target {
  dimension: winner {
    sql: 'addon_parent' ;;
  }
}
