// The PDF CV, rendered from the career record at build time:
//   cd frontend && npm run cv      (writes frontend/public/cv.pdf)
// The data is the JSON written by `backend export-site` (npm run record), so edit
// backend/data/record/*.yaml, not this file. This file is only the layout.

#let record = json("/frontend/src/content/record.generated.json")
#let profile = record.profile

#let accent = rgb("#1f6feb")
#let muted = luma(90)

#set document(title: profile.name + " — CV", author: profile.name)
#set page(paper: "a4", margin: (x: 1.7cm, y: 1.5cm))
#set text(font: "Libertinus Serif", size: 10.5pt, lang: "en")
#set par(justify: false, leading: 0.55em)
#set list(indent: 0.2em, body-indent: 0.5em, spacing: 0.55em, marker: text(fill: muted)[•])
#show link: set text(fill: accent)

#let months = ("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")
// "2025-03" -> "Mar 2025"
#let month-year(value) = {
  let (year, month) = value.split("-")
  months.at(int(month) - 1) + " " + year
}
#let date-range(start, end) = month-year(start) + " – " + if end == none { "present" } else { month-year(end) }

#let section(title) = {
  v(0.9em)
  text(size: 9pt, weight: "bold", tracking: 0.12em, fill: accent, upper(title))
  v(-0.6em)
  line(length: 100%, stroke: 0.5pt + luma(200))
  v(0.1em)
}

// Left: title and subtitle. Right: dates, muted.
#let entry(title, subtitle, when) = grid(
  columns: (1fr, auto),
  column-gutter: 1em,
  [*#title* #if subtitle != none [#text(fill: muted)[· #subtitle]]],
  text(size: 9.5pt, fill: muted, when),
)

// ---------- Header ----------
#text(size: 22pt, weight: "bold", profile.name)
#v(-0.4em)
#text(size: 12pt, fill: muted, profile.headline)
#v(0.1em)
#{
  let items = (
    profile.city,
    link("mailto:" + profile.email, profile.email),
    link("https://www." + profile.linkedin, profile.linkedin),
  )
  if profile.at("github", default: none) != none {
    items.push(link("https://" + profile.github, profile.github))
  }
  if profile.at("website", default: none) != none {
    items.push(link("https://" + profile.website, profile.website))
  }
  text(size: 9.5pt, items.join("  ·  "))
}

// ---------- Summary ----------
#section("Summary")
#profile.summary

// ---------- Experience ----------
#section("Experience")
#for (i, job) in record.jobs.enumerate() {
  if i > 0 { v(0.5em) }
  block(breakable: true, {
    entry(job.role, job.company, date-range(job.start, job.end))
    v(-0.45em)
    text(size: 9.5pt, fill: muted, job.location + " · " + job.duration)
    if job.at("summary", default: none) != none {
      v(-0.2em)
      par(job.summary)
    }
    v(-0.2em)
    list(..job.results.map(r => r.text))
    v(-0.2em)
    text(size: 9pt, fill: muted)[_Stack:_ #job.stack.join(", ")]
  })
}

// ---------- Education ----------
#section("Education")
#for edu in record.education {
  entry(edu.degree, edu.school, date-range(edu.start, edu.end))
  if edu.at("focus", default: none) != none {
    v(-0.45em)
    text(size: 9.5pt, fill: muted, edu.focus)
  }
}

// ---------- Certifications ----------
#if record.certifications.len() > 0 {
  section("Certifications")
  for cert in record.certifications {
    let when = str(cert.year) + if cert.at("expires", default: none) != none { " – " + str(cert.expires) }
    let name = if cert.at("verify_url", default: none) != none { link(cert.verify_url, cert.name) } else { cert.name }
    entry(name, cert.issuer, when)
  }
}

// ---------- Skills ----------
#section("Skills")
#grid(
  columns: (auto, 1fr),
  column-gutter: 1em,
  row-gutter: 0.6em,
  ..record.skills.map(group => (strong(group.label), group.items.join(", "))).flatten(),
  strong("Spoken"), profile.languages.join(", "),
)
