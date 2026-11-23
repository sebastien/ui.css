// Tag inputs: Enter adds a chip, Backspace on an empty field removes the last.
document.addEventListener("click", (event) => {
  const remove = event.target.closest?.(".tag > button")
  if (remove) { remove.closest(".tag").remove(); return }
  const tags = event.target.closest?.(".tags")
  if (tags && event.target === tags) tags.querySelector("input")?.focus()
})
document.addEventListener("keydown", (event) => {
  const input = event.target.closest?.(".tags input")
  if (!input) return
  const value = input.value.trim()
  if (event.key === "Enter" && value) {
    event.preventDefault()
    const tag = document.createElement("span")
    tag.className = "tag"
    tag.append(value)
    const button = document.createElement("button")
    button.setAttribute("aria-label", "Remove " + value)
    button.textContent = "×"
    tag.append(button)
    input.before(tag)
    input.value = ""
  } else if (event.key === "Backspace" && !input.value) {
    input.previousElementSibling?.matches(".tag") && input.previousElementSibling.remove()
  }
})

// Tag autocomplete: filter suggestions, arrows move, Enter/click picks.
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-autocomplete]").forEach((field, index) => {
    const input = field.querySelector("input")
    const menu = field.nextElementSibling
    const all = menu.dataset.options.split(",")
    const anchor = "--tags-" + index
    field.style.anchorName = anchor
    menu.style.positionAnchor = anchor
    menu.style.setProperty("--popover-anchor", anchor)
    let active = -1
    const taken = () => [...field.querySelectorAll(".tag")].map((tag) => tag.firstChild.textContent.toLowerCase())
    const items = () => [...menu.querySelectorAll("[role=option]")]
    const close = () => { if (menu.matches(":popover-open")) menu.hidePopover(); field.setAttribute("aria-expanded", "false"); active = -1 }
    const highlight = (next) => {
      const list = items()
      if (!list.length) return
      active = (next + list.length) % list.length
      list.forEach((item, i) => item.setAttribute("aria-selected", i === active))
    }
    const render = () => {
      const q = input.value.trim().toLowerCase()
      const matches = all.filter((name) => !taken().includes(name.toLowerCase()) && name.toLowerCase().includes(q))
      menu.replaceChildren(...matches.map((name) => {
        const option = document.createElement("button")
        option.type = "button"; option.setAttribute("role", "option"); option.tabIndex = -1; option.textContent = name
        option.addEventListener("pointerdown", (event) => event.preventDefault())
        option.addEventListener("click", () => pick(name))
        return option
      }))
      if (!matches.length) return close()
      if (!menu.matches(":popover-open")) menu.showPopover()
      field.setAttribute("aria-expanded", "true")
      highlight(0)
    }
    const pick = (name) => {
      const tag = document.createElement("span")
      tag.className = "tag"; tag.append(name)
      const button = document.createElement("button")
      button.setAttribute("aria-label", "Remove " + name); button.textContent = "×"
      tag.append(button); input.before(tag)
      input.value = ""; close(); input.focus()
    }
    input.addEventListener("input", render)
    input.addEventListener("focus", render)
    input.addEventListener("blur", close)
    input.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") { event.preventDefault(); menu.matches(":popover-open") ? highlight(active + 1) : render() }
      else if (event.key === "ArrowUp") { event.preventDefault(); highlight(active - 1) }
      else if (event.key === "Enter" && active >= 0 && menu.matches(":popover-open")) { event.preventDefault(); event.stopImmediatePropagation(); pick(items()[active].textContent) }
      else if (event.key === "Escape") close()
    }, true)
  })
})

// Segmented toggles: single-select among plain aria-pressed options.
document.addEventListener("click", (event) => {
  const option = event.target.closest?.(".selector.toggle > button[aria-pressed]")
  if (!option || option.disabled) return
  option.closest(".selector").querySelectorAll(":scope > button[aria-pressed]").forEach((item) => {
    item.setAttribute("aria-pressed", item === option)
  })
})

document.addEventListener("click", (event) => {
  const tab = event.target.closest?.(".tabs .tab")
  if (!tab) return
  const tabs = tab.closest(".tabs")
  tabs.querySelectorAll(".tab").forEach((item) => {
    const selected = item === tab
    item.classList.toggle("active", selected)
    item.setAttribute("aria-selected", selected)
  })
})

// Mark the section in view in the table of contents.
document.addEventListener("DOMContentLoaded", () => {
  const links = new Map([...document.querySelectorAll('nav[aria-label="Table of contents"] a[href^="#"]')].map((a) => [a.getAttribute("href").slice(1), a]))
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
    if (!visible) return
    links.forEach((a, id) => a.setAttribute("aria-current", id === visible.target.id))
  }, { rootMargin: "-10% 0px -80% 0px" })
  links.forEach((_, id) => { const section = document.getElementById(id); if (section) observer.observe(section) })
})

// Table of contents search: narrows links (a group name keeps its whole
// group), hides empty groups, Enter jumps to the first match, "/" focuses.
document.addEventListener("DOMContentLoaded", () => {
  const search = document.querySelector("[data-toc-search]")
  const list = document.getElementById("toc-list")
  const empty = list.querySelector(":scope > p")
  const groups = [...list.querySelectorAll(":scope > div")]
  const filter = () => {
    const query = search.value.trim().toLowerCase()
    groups.forEach((group) => {
      const groupMatch = group.querySelector("strong").textContent.toLowerCase().includes(query)
      let any = false
      group.querySelectorAll("a").forEach((a) => {
        a.hidden = !(groupMatch || a.textContent.toLowerCase().includes(query))
        any ||= !a.hidden
      })
      group.hidden = !any
    })
    // Section headings (e.g. Patterns) show while a group follows them.
    list.querySelectorAll(":scope > strong").forEach((heading) => {
      let next = heading.nextElementSibling
      while (next?.localName === "div" && next.hidden) next = next.nextElementSibling
      heading.hidden = next?.localName !== "div"
    })
    empty.hidden = groups.some((group) => !group.hidden)
    list.scrollTop = 0
  }
  search.addEventListener("input", filter)
  search.addEventListener("keydown", (event) => {
    if (event.key === "Enter") list.querySelector("a:not([hidden])")?.click()
    else if (event.key === "Escape" && search.value) { search.value = ""; filter() }
  })
  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || event.target.closest?.("input, textarea, select, [contenteditable]")) return
    event.preventDefault()
    search.focus()
  })
})

document.addEventListener("DOMContentLoaded", () => {
  const themeSwitch = document.querySelector("#theme-switch")
  const applyTheme = (dark) => {
    document.documentElement.classList.toggle("dark", dark)
    document.documentElement.classList.toggle("light", !dark)
    themeSwitch.setAttribute("aria-checked", dark)
    themeSwitch.setAttribute("aria-label", `Switch to ${dark ? "light" : "dark"} mode`)
  }
  // Initialize once from the OS preference; afterwards the toggle is manual.
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ?? false
  themeSwitch.checked = prefersDark
  applyTheme(prefersDark)
  // Recoloring the whole specimen is one long restyle that would freeze the
  // knob mid-slide and start thousands of color transitions: let the knob
  // finish, then switch with transitions off for that one frame.
  const noTransitions = document.createElement("style")
  noTransitions.textContent = "*, *::before, *::after { transition: none !important }"
  let pending
  themeSwitch.addEventListener("change", () => {
    clearTimeout(pending)
    pending = setTimeout(() => {
      document.head.append(noTransitions)
      applyTheme(themeSwitch.checked)
      document.body.offsetHeight
      requestAnimationFrame(() => noTransitions.remove())
    }, 160)
  })

  document.querySelectorAll("input[type=range].tinted").forEach((range) => {
    const updateProgress = () => {
      const value = Number(range.value)
      const min = Number(range.min || 0)
      const max = Number(range.max || 100)
      range.style.setProperty("--range-progress", `${((value - min) / (max - min)) * 100}%`)
    }
    range.addEventListener("input", updateProgress)
    updateProgress()
  })
})

// Inspector fields: −/+ steppers, linked size, slider and value pairs, and
// ranges that echo their value into a field slot. The values are
// application data; these lines only wire the demos.
const rangeProgress = (range) => {
  const min = Number(range.min || 0)
  const max = Number(range.max || 100)
  return `${((Number(range.value) - min) / (max - min)) * 100}%`
}
const lockedFields = (lock) => lock.getAttribute("aria-controls").split(" ").map((id) => document.getElementById(id))
const keepRatio = (lock) => {
  const [width, height] = lockedFields(lock)
  lock.ratio = Number(width.value) / Number(height.value)
}
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("button[data-lock]").forEach(keepRatio)
})
document.addEventListener("click", (event) => {
  const step = event.target.closest?.("button[data-step]")
  if (step) {
    const input = step.parentElement.querySelector("input[type=number]")
    if (!input || input.disabled) return
    Number(step.dataset.step) < 0 ? input.stepDown() : input.stepUp()
    input.dispatchEvent(new Event("input", { bubbles: true }))
    return
  }
  const lock = event.target.closest?.("button[data-lock]")
  if (!lock) return
  const pressed = lock.getAttribute("aria-pressed") !== "true"
  lock.setAttribute("aria-pressed", pressed)
  if (pressed) keepRatio(lock)
})
document.addEventListener("input", (event) => {
  const field = event.target
  // A pressed lock scales the other side by the ratio it kept.
  const lock = field.id && document.querySelector(`button[data-lock][aria-pressed="true"][aria-controls~="${field.id}"]`)
  if (lock && Number(field.value) > 0) {
    const [width, height] = lockedFields(lock)
    if (field === width) height.value = Math.round(Number(width.value) / lock.ratio)
    else width.value = Math.round(Number(height.value) * lock.ratio)
  }
  // A slider and its value field stay in step.
  field.closest("[data-sync]")?.querySelectorAll("input").forEach((other) => {
    if (other === field) return
    other.value = field.value
    if (other.type === "range") other.style.setProperty("--range-progress", rangeProgress(other))
  })
  // A range inside a field echoes its value into the slot.
  const echo = field.type === "range" && field.parentElement.querySelector("[data-unit]")
  if (echo) {
    echo.textContent = field.value + echo.dataset.unit
    field.setAttribute("aria-valuetext", echo.textContent)
  }
  // A color editor shows its value; an expandable property previews its parts.
  if (field.type === "color" && field.nextElementSibling?.localName === "span") field.nextElementSibling.textContent = field.value.toUpperCase()
  const parts = field.closest?.(".props details details")
  if (parts) parts.querySelector(":scope > summary > :nth-child(2)").textContent = [...parts.querySelectorAll(":scope > label input")].map((input) => input.value).join(", ")
})

// Guided questions: ranked picks number themselves in pick order, a
// choice reveals its follow-up, the amount form estimates a weekly
// repayment, and consent enables its action. Demo wiring only.
const rank = (form) => form.querySelectorAll("input[type=checkbox]").forEach((box) => {
  const badge = box.closest("label").querySelector(".count")
  const place = form.order.indexOf(box)
  badge.hidden = place < 0
  badge.textContent = place + 1
})
const estimate = (form) => {
  const amount = Number(form.elements.amount.value) || 0
  const years = Number(form.querySelector("[name=gq-term]:checked").value)
  const weekly = (amount * (1 + 0.12 * years)) / (years * 52)
  form.querySelector("output").textContent = "$" + Math.round(weekly).toLocaleString()
}
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("form[data-ranked]").forEach((form) => (form.order = [...form.querySelectorAll("input[type=checkbox]:checked")]))
  document.querySelectorAll("form[data-estimate]").forEach(estimate)
})
document.addEventListener("change", (event) => {
  const input = event.target
  const ranked = input.closest?.("form[data-ranked]")
  if (ranked && input.type === "checkbox") {
    ranked.order = ranked.order.filter((box) => box !== input)
    if (input.checked) ranked.order.push(input)
    rank(ranked)
  }
  const reveal = input.closest?.("[data-reveal]")
  if (reveal) document.getElementById(reveal.dataset.reveal).hidden = reveal.querySelector(":checked")?.value !== "yes"
  if (input.matches?.("[data-enables]")) document.getElementById(input.getAttribute("aria-controls")).disabled = input.type === "checkbox" ? !input.checked : !input.value.trim()
})
document.addEventListener("input", (event) => {
  if (event.target.matches?.("input[type=text][data-enables]")) document.getElementById(event.target.getAttribute("aria-controls")).disabled = !event.target.value.trim()
  const form = event.target.closest?.("form[data-estimate]")
  if (form) estimate(form)
})
document.addEventListener("click", (event) => {
  const form = event.target.closest?.("[data-clear]")?.closest("form[data-ranked]")
  if (!form) return
  form.querySelectorAll("input[type=checkbox]").forEach((box) => (box.checked = false))
  form.order = []
  rank(form)
})

// Documents and signing: buttons open their hidden file input, picked
// files become numbered pages, the agreement unlocks its confirmations
// once read to the end, and the pad signs for the selected person.
// Demo wiring only.
const pageSize = (bytes) => (bytes >= 1e6 ? (bytes / 1e6).toFixed(1) + " MB" : Math.max(1, Math.round(bytes / 1e3)) + " KB")
const numberPages = (list) => list.querySelectorAll(".attachment").forEach((page, index) => {
  page.querySelector(".title").textContent = "Page " + (index + 1)
  page.querySelector(".action").setAttribute("aria-label", "Remove page " + (index + 1))
})
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-page-list]").forEach((list) => (list.template = list.querySelector(".attachment").cloneNode(true)))
  document.querySelectorAll("[data-pad]").forEach((pad) => {
    const canvas = pad.querySelector("canvas")
    const context = canvas.getContext("2d")
    const input = pad.querySelector("input")
    const form = pad.closest("form")
    const point = (event) => {
      const box = canvas.getBoundingClientRect()
      return [event.clientX - box.left, event.clientY - box.top]
    }
    const fit = () => {
      const box = canvas.getBoundingClientRect()
      canvas.width = box.width * devicePixelRatio
      canvas.height = box.height * devicePixelRatio
      context.scale(devicePixelRatio, devicePixelRatio)
      context.lineWidth = 2.25
      context.lineCap = context.lineJoin = "round"
    }
    let drawing = false
    pad.inked = false
    pad.typing = () => !input.hidden
    pad.done = () => (pad.typing() ? Boolean(input.value.trim()) : pad.inked)
    pad.update = () => {
      pad.querySelector("[data-pad-hint]").hidden = pad.typing() || pad.inked
      const submit = form.querySelector("[data-sign-submit]")
      if (submit) submit.disabled = !pad.done()
    }
    pad.clear = () => {
      context.clearRect(0, 0, canvas.width, canvas.height)
      pad.inked = false
      input.value = ""
      pad.update()
    }
    canvas.addEventListener("pointerdown", (event) => {
      if (!canvas.width) fit()
      drawing = true
      canvas.setPointerCapture(event.pointerId)
      context.strokeStyle = getComputedStyle(pad).color
      context.beginPath()
      context.moveTo(...point(event))
    })
    canvas.addEventListener("pointermove", (event) => {
      if (!drawing) return
      context.lineTo(...point(event))
      context.stroke()
      if (!pad.inked) {
        pad.inked = true
        pad.update()
      }
    })
    canvas.addEventListener("pointerup", () => (drawing = false))
    input.addEventListener("input", pad.update)
    fit()
  })
})
document.addEventListener("click", (event) => {
  const pick = event.target.closest?.("[data-pick]")
  if (pick) document.getElementById(pick.getAttribute("aria-controls")).click()
  const remove = event.target.closest?.("[data-page-list] .action")
  if (remove) {
    const list = remove.closest("[data-page-list]")
    remove.closest(".attachment").remove()
    numberPages(list)
  }
  const remind = event.target.closest?.("[data-remind]")
  if (remind) {
    remind.textContent = "Sent"
    remind.disabled = true
  }
  const mode = event.target.closest?.("form[data-sign] [data-mode]")
  if (mode) {
    const pad = mode.closest("form").querySelector("[data-pad]")
    const typing = mode.dataset.mode === "type"
    pad.querySelector("canvas").hidden = typing
    pad.querySelector("input").hidden = !typing
    if (typing) pad.querySelector("input").focus()
    pad.update()
  }
  const clear = event.target.closest?.("[data-pad-clear]")
  if (clear) clear.closest("form").querySelector("[data-pad]").clear()
  const sign = event.target.closest?.("[data-sign-submit]")
  if (sign) {
    const form = sign.closest("form")
    const signer = form.querySelector("[data-signer]:checked")
    if (!signer) return
    const row = signer.closest("label")
    row.toggleAttribute("data-signed", true)
    row.querySelector("small").textContent = "Signed just now"
    // The status pill sits before a trailing control, or ends a row led by its control.
    const pill = '<span class="pill success">Signed</span>'
    if (!row.querySelector(".pill")) {
      if (signer.nextElementSibling) row.insertAdjacentHTML("beforeend", pill)
      else signer.insertAdjacentHTML("beforebegin", pill)
    }
    const next = form.querySelector("label.choice:not([data-signed]) [data-signer]")
    if (next) {
      next.checked = true
      next.dispatchEvent(new Event("change", { bubbles: true }))
    } else {
      signer.checked = false
      form.querySelector("[data-pad]").clear()
      form.querySelectorAll("[data-pad], [data-pad-part]").forEach((part) => (part.hidden = true))
      form.querySelector("[data-signer-name]").parentElement.textContent = "Everyone on this device has signed."
      sign.textContent = "Finish"
      sign.disabled = false
      sign.removeAttribute("data-sign-submit")
    }
  }
})
document.addEventListener("change", (event) => {
  const input = event.target
  if (input.matches?.("[data-pages-input]")) {
    const list = document.getElementById(input.dataset.pagesInput)
    for (const file of input.files) {
      const page = list.template.cloneNode(true)
      const description = page.querySelector(".description")
      const kind = (file.name.split(".").pop() || "file").toUpperCase()
      page.dataset.state = "uploading"
      description.textContent = "Uploading…"
      if (file.type.startsWith("image/")) page.querySelector("img").src = URL.createObjectURL(file)
      list.append(page)
      setTimeout(() => {
        delete page.dataset.state
        description.textContent = `${kind} · ${pageSize(file.size)}`
      }, 1200)
    }
    numberPages(list)
    input.value = ""
  }
  const ack = input.closest?.("[data-ack]")
  if (ack) ack.closest("form").querySelector("[data-continue]").disabled = ![...ack.querySelectorAll("input")].every((box) => box.checked)
  if (input.matches?.("[data-signer]")) {
    const form = input.closest("form")
    const name = input.value
    const again = input.closest("label").hasAttribute("data-signed")
    form.querySelector("[data-signer-name]").textContent = name
    form.querySelector("[data-sign-submit]").textContent = (again ? "Sign again as " : "Sign as ") + name
    form.querySelector("[data-pad]").clear()
  }
})
// Reading to the end of the agreement unlocks the confirmations.
document.addEventListener("scroll", (event) => {
  const agreement = event.target
  if (!agreement.matches?.("[data-read]") || agreement.scrollTop + agreement.clientHeight < agreement.scrollHeight - 8) return
  const form = agreement.closest("form")
  const ack = form.querySelector("[data-ack]")
  if (!ack.disabled) return
  ack.disabled = false
  const status = form.querySelector("[data-read-status]")
  status.querySelector("iconify-icon").setAttribute("icon", "lucide:check")
  status.querySelector("iconify-icon").classList.add("tx-success")
  status.querySelector("span").textContent = "You've reached the end. Each person can now confirm."
}, true)

// Item lists: a row renders its values through [data-bind] / [data-if]
// / [data-unless] slots. Edit and Add open the form's editor template in
// place, Save renders the row back, Remove leaves an Undo row, and the
// summary, totals check, empty state and next action follow the list.
// Demo wiring only.
const amount = (value) => Number(String(value ?? "").replace(/[^\d.]/g, "")) || 0
const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("")
const itemValues = (item) => {
  if (item.matches("[data-undo-row]")) return null
  if (item.matches("[data-editor-item]")) return item.row ? itemValues(item.row) : null
  if (!item.values && item.dataset.values) item.values = JSON.parse(item.dataset.values)
  return item.values ?? null
}
const renderItem = (form, values) => {
  const row = form.querySelector("template[data-row]").content.firstElementChild.cloneNode(true)
  row.values = values
  row.querySelectorAll("[data-bind]").forEach((slot) => {
    const value = slot.dataset.bind === "initials" ? initials(values.name ?? "") : (values[slot.dataset.bind] ?? "")
    slot.textContent = slot.hasAttribute("data-money") ? amount(value).toLocaleString() : value
  })
  row.querySelectorAll("[data-if], [data-unless]").forEach((slot) => {
    slot.hidden = Boolean((slot.dataset.if && !values[slot.dataset.if]) || (slot.dataset.unless && values[slot.dataset.unless]))
  })
  return row
}
const syncItems = (form) => {
  const list = form.querySelector("[data-items]")
  const editor = list.querySelector("[data-editor-item]")
  const items = [...list.children].map(itemValues).filter(Boolean)
  const total = (key) => items.reduce((sum, item) => sum + amount(item[key]), 0)
  form.querySelectorAll("[data-add]").forEach((add) => (add.hidden = Boolean(editor)))
  form.querySelector("[data-empty]")?.toggleAttribute("hidden", items.length > 0 || Boolean(editor))
  form.querySelector("[data-summary]")?.toggleAttribute("hidden", items.length === 0)
  form.querySelectorAll("[data-sum]").forEach((slot) => (slot.textContent = total(slot.dataset.sum).toLocaleString()))
  form.querySelectorAll("[data-count]").forEach((slot) => (slot.textContent = items.length))
  form.querySelectorAll("[data-check-total]").forEach((check) => {
    const sum = total(check.dataset.checkTotal)
    check.querySelector("[data-total]").textContent = sum
    check.hidden = items.length === 0 || sum === Number(check.dataset.target)
  })
  const next = form.querySelector("[data-next]")
  next.disabled = Boolean(editor)
  if (next.dataset.emptyLabel) next.textContent = items.length ? next.dataset.label : next.dataset.emptyLabel
  editor?.querySelectorAll("[data-show-if]").forEach((field) => (field.hidden = !editor.querySelector(`[name=${field.dataset.showIf}]`).checked))
}
const closeEditor = (editor) => {
  if (editor.row) editor.replaceWith(editor.row)
  else editor.remove()
}
const openEditor = (form, row, { focus = true } = {}) => {
  const open = form.querySelector("[data-editor-item]")
  if (open) closeEditor(open)
  const editor = form.querySelector("template[data-editor]").content.firstElementChild.cloneNode(true)
  const values = row ? itemValues(row) : {}
  editor.row = row
  editor.querySelector("[data-editor-title]").textContent = row ? editor.dataset.editTitle : editor.dataset.addTitle
  editor.querySelector("[data-remove]").hidden = !row
  editor.querySelectorAll("[name]").forEach((input) => {
    if (!(input.name in values)) return
    if (input.type === "checkbox") input.checked = Boolean(values[input.name])
    else if (input.inputMode === "numeric" && values[input.name] !== "") input.value = amount(values[input.name]).toLocaleString()
    else input.value = values[input.name]
  })
  if (row) row.replaceWith(editor)
  else form.querySelector("[data-items]").append(editor)
  syncItems(form)
  if (focus) editor.querySelector("[name]").focus()
}
const saveEditor = (editor) => {
  const form = editor.closest("form")
  const inputs = [...editor.querySelectorAll("[name]")]
  if (!inputs.every((input) => input.closest("[hidden]") || input.reportValidity())) return
  const values = { ...(editor.row ? itemValues(editor.row) : {}) }
  inputs.forEach((input) => {
    const skipped = Boolean(input.closest("[hidden]"))
    values[input.name] = input.type === "checkbox" ? input.checked && !skipped : skipped ? "" : input.value.trim()
  })
  const row = renderItem(form, values)
  editor.replaceWith(row)
  syncItems(form)
  row.querySelector("[data-edit]").focus()
}
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("form[data-crud]").forEach((form) => {
    if (form.dataset.open === "add") openEditor(form, null, { focus: false })
    syncItems(form)
  })
})
document.addEventListener("click", (event) => {
  const form = event.target.closest?.("form[data-crud]")
  if (!form) return
  const button = event.target.closest("button")
  if (!button) return
  const editor = button.closest("[data-editor-item]")
  if (button.matches("[data-edit]")) openEditor(form, button.closest("li"))
  else if (button.matches("[data-add]")) openEditor(form, null)
  else if (button.matches("[data-save]")) saveEditor(editor)
  else if (button.matches("[data-cancel]")) {
    closeEditor(editor)
    syncItems(form)
  } else if (button.matches("[data-remove]")) {
    const undo = document.createElement("li")
    undo.className = `${editor.row.className} tx-muted`
    undo.toggleAttribute("data-undo-row", true)
    undo.row = editor.row
    const label = Object.assign(document.createElement("span"), { className: "fill" })
    label.append("Removed ", Object.assign(document.createElement("strong"), { textContent: editor.row.querySelector("[data-label]").textContent }))
    const again = Object.assign(document.createElement("button"), { type: "button", className: "ghost compact", textContent: "Undo" })
    again.toggleAttribute("data-undo", true)
    undo.append(label, again)
    editor.replaceWith(undo)
    syncItems(form)
    again.focus()
  } else if (button.matches("[data-undo]")) {
    const undo = button.closest("[data-undo-row]")
    undo.replaceWith(undo.row)
    syncItems(form)
  }
})
document.addEventListener("change", (event) => {
  const form = event.target.closest?.("form[data-crud]")
  if (form && event.target.closest("[data-editor-item]")) syncItems(form)
})
document.addEventListener("keydown", (event) => {
  const editor = event.target.closest?.("[data-editor-item]")
  if (!editor) return
  if (event.key === "Escape") {
    const form = editor.closest("form")
    closeEditor(editor)
    syncItems(form)
  } else if (event.key === "Enter" && event.target.matches("input:not([type=checkbox])")) {
    event.preventDefault()
    saveEditor(editor)
  }
})

// Collections: search, filters and sort narrow and order the rows in
// place; a header checkbox selects the shown rows and a bulk bar counts
// the selection. Rows are [data-row] inside [data-rows]. Demo wiring only.
const syncSelection = (collection) => {
  const boxes = [...collection.querySelectorAll("[data-row] input[type=checkbox]")]
  const shown = boxes.filter((box) => !box.closest("[data-row]").hidden)
  const selected = boxes.filter((box) => box.checked).length
  const all = collection.querySelector("[data-select-all]")
  if (all) {
    const shownSelected = shown.filter((box) => box.checked).length
    all.checked = shown.length > 0 && shownSelected === shown.length
    all.indeterminate = shownSelected > 0 && !all.checked
  }
  collection.querySelectorAll("[data-selected]").forEach((slot) => (slot.textContent = selected))
  collection.querySelector("[data-bulk]")?.toggleAttribute("hidden", selected === 0)
}
const filterCollection = (collection) => {
  const search = collection.querySelector("[data-search]")
  const query = search?.value.trim() ?? ""
  const filters = [...collection.querySelectorAll("[data-filter]")].map((group) => {
    const pressed = group.querySelector("[aria-pressed=true]")
    const values = pressed ? [pressed.dataset.value] : [...group.querySelectorAll("input:checked")].map((input) => input.value)
    return [group.dataset.filter, values.filter((value) => value && value !== "all")]
  })
  const rows = [...collection.querySelectorAll("[data-row]")]
  let shown = 0
  rows.forEach((row) => {
    const matches = row.textContent.toLowerCase().includes(query.toLowerCase()) && filters.every(([key, values]) => !values.length || values.includes(row.dataset[key]))
    row.hidden = !matches
    if (matches) shown += 1
  })
  collection.querySelectorAll("[data-shown]").forEach((slot) => (slot.textContent = shown))
  collection.querySelectorAll("[data-total]").forEach((slot) => (slot.textContent = rows.length))
  filters.forEach(([key, values]) => {
    const count = collection.querySelector(`[data-filter-count="${key}"]`)
    if (!count) return
    count.textContent = values.length
    count.hidden = values.length === 0
  })
  collection.querySelector("[data-rows]").hidden = shown === 0
  const empty = collection.querySelector("[data-no-results]")
  if (empty) {
    empty.hidden = shown > 0
    empty.querySelector("[data-query]").textContent = query ? `“${query}”` : "these filters"
  }
  syncSelection(collection)
}
const sortRows = (collection, value, descending) => {
  const rows = [...collection.querySelectorAll("[data-row]")]
  const compare = (a, b) => {
    const [x, y] = [value(a), value(b)]
    const numeric = x !== "" && y !== "" && !Number.isNaN(Number(x)) && !Number.isNaN(Number(y))
    return numeric ? Number(x) - Number(y) : x.localeCompare(y)
  }
  rows.sort((a, b) => (descending ? -compare(a, b) : compare(a, b)))
  rows.forEach((row) => row.parentElement.append(row))
}
document.addEventListener("DOMContentLoaded", () => document.querySelectorAll("[data-collection]").forEach(filterCollection))
document.addEventListener("input", (event) => {
  if (event.target.matches?.("[data-search]")) filterCollection(event.target.closest("[data-collection]"))
})
document.addEventListener("change", (event) => {
  const collection = event.target.closest?.("[data-collection]")
  if (!collection) return
  if (event.target.closest("[data-filter]")) filterCollection(collection)
  if (event.target.matches("[data-select-all]")) {
    collection.querySelectorAll("[data-row]:not([hidden]) input[type=checkbox]").forEach((box) => (box.checked = event.target.checked))
  }
  if (event.target.matches("[data-sort-rows]")) {
    const option = event.target.selectedOptions[0]
    sortRows(collection, (row) => row.dataset[option.value] ?? "", option.hasAttribute("data-descending"))
  }
  if (event.target.type === "checkbox") syncSelection(collection)
})
document.addEventListener("click", (event) => {
  const collection = event.target.closest?.("[data-collection]")
  if (!collection) return
  if (event.target.closest("[data-filter] > button[aria-pressed]")) filterCollection(collection)
  if (event.target.closest("[data-clear-filters]")) {
    const search = collection.querySelector("[data-search]")
    if (search) search.value = ""
    collection.querySelectorAll("[data-filter]").forEach((group) => {
      group.querySelectorAll("[aria-pressed]").forEach((button, index) => button.setAttribute("aria-pressed", index === 0))
      group.querySelectorAll("input").forEach((input) => (input.checked = false))
    })
    filterCollection(collection)
    search?.focus()
  }
  if (event.target.closest("[data-clear-selection]")) {
    collection.querySelectorAll("[data-row] input[type=checkbox]").forEach((box) => (box.checked = false))
    syncSelection(collection)
  }
  const sort = event.target.closest("thead th[aria-sort] > button")
  if (sort) {
    const header = sort.parentElement
    const descending = header.getAttribute("aria-sort") === "ascending"
    header.closest("tr").querySelectorAll("th[aria-sort]").forEach((th) => th.setAttribute("aria-sort", "none"))
    header.setAttribute("aria-sort", descending ? "descending" : "ascending")
    sortRows(collection, (row) => {
      const cell = row.cells[header.cellIndex]
      return cell.dataset.sortValue ?? cell.textContent.trim()
    }, descending)
  }
})

// Property grid: the pane describes the focused property, the search
// filters rows, and the order switches between categories and A–Z.
const propsItems = (grid) => [...grid.querySelectorAll(":scope > details")].flatMap((category) => [...category.children].filter((item) => item.localName !== "summary"))
const propsName = (item) => (item.localName === "details" ? item.querySelector(":scope > summary > :first-child") : item.firstElementChild).textContent.trim()
document.addEventListener("focusin", (event) => {
  const row = event.target.closest?.(".props :is(label, div, summary)")
  const grid = row?.closest(".props")
  if (!grid || (row.localName === "summary" && row.parentElement.parentElement === grid)) return
  grid.querySelectorAll(".selected").forEach((item) => item.classList.remove("selected"))
  row.classList.add("selected")
  const help = document.getElementById(grid.dataset.help)
  if (!help) return
  help.querySelector("strong").textContent = propsName(row.localName === "summary" ? row.parentElement : row)
  help.querySelector("p").textContent = (row.matches("[aria-description]") ? row : row.querySelector("[aria-description]"))?.getAttribute("aria-description") ?? ""
})
document.addEventListener("input", (event) => {
  const search = event.target.closest?.("input[data-props-search]")
  if (!search) return
  const grid = document.getElementById(search.getAttribute("aria-controls"))
  const query = search.value.trim().toLowerCase()
  propsItems(grid).forEach((item) => (item.hidden = Boolean(query) && !propsName(item).toLowerCase().includes(query)))
  grid.querySelectorAll(":scope > details").forEach((category) => {
    category.hidden = Boolean(query) && [...category.children].every((item) => item.localName === "summary" || item.hidden)
    if (query && !category.hidden) category.open = true
  })
})
document.addEventListener("click", (event) => {
  const order = event.target.closest?.("button[data-props-sort]")
  if (!order) return
  const grid = document.getElementById(order.getAttribute("aria-controls"))
  const categories = [...grid.querySelectorAll(":scope > details")]
  const items = propsItems(grid)
  items.forEach((item, index) => {
    item.home ??= item.parentElement
    item.rank ??= index
  })
  const alphabetic = order.dataset.propsSort === "alphabetic"
  categories.forEach((category) => {
    category.querySelector(":scope > summary").hidden = alphabetic
    if (alphabetic) category.open = true
  })
  items.sort(alphabetic ? (a, b) => propsName(a).localeCompare(propsName(b)) : (a, b) => a.rank - b.rank)
  items.forEach((item) => (alphabetic ? categories[0] : item.home).append(item))
})
