# The plugin of the chartplotter docs site for Flight Manual (site.fm).
# Two pages had React components of Docusaurus: <LiveChart /> on the home
# page and <Chart1Tests /> on the page of Chart 1. The plugin puts an
# empty element in their place, and the script assets/live.js
# (docs/fm/style/live.js) makes the live chart in it. The import lines
# of the components go out.

proc source {page text} {
    set out {}
    foreach line [split $text \n] {
        if {[regexp {^import \w+ from '@site/} $line]} { continue }
        switch -- [string trim $line] {
            "<LiveChart />"   { set line FMLIVECHART }
            "<Chart1Tests />" { set line FMCHART1 }
        }
        lappend out $line
    }
    return [join $out \n]
}

proc html {page body} {
    string map {
        <p>FMLIVECHART</p> {<div data-live-chart class="liveChart liveChart--loading">Loading the live chart…</div>}
        <p>FMCHART1</p>    {<div data-chart1 class="liveChart liveChart--loading">Loading the chart…</div>}
    } $body
}

proc head {page} {
    if {[dict get $page src] ni {docs/docs/intro.md docs/docs/chart1.md}} { return "" }
    set up [string repeat ../ [regexp -all / [dict get $page page]]]
    return "<script type=\"module\" src=\"${up}assets/live.js\"></script>"
}
