include: "base.view.lkml"

view: +target {
  dimension: winner_before {
    sql: 'interleaved_child' ;;
  }

  dimension: winner_after {
    sql: 'interleaved_child' ;;
  }
}
