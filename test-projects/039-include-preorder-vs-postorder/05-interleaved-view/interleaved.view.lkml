include: "base.view.lkml"

view: +target {
  dimension: winner_before {
    sql: 'interleaved_before' ;;
  }

  dimension: winner_after {
    sql: 'interleaved_before' ;;
  }
}

include: "interleaved_child.view.lkml"

view: +target {
  dimension: winner_after {
    sql: 'interleaved_after' ;;
  }
}
