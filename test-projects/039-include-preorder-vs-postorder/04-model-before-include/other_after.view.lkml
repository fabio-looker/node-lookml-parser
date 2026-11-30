include: "base.view.lkml"

view: +target {
  dimension: winner {
    sql: 'other_after' ;;
  }
}
