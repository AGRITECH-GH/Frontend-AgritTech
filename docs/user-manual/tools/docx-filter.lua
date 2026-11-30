-- Pandoc filter used when building the Word version of the manual.
-- * "<!-- pagebreak -->" in the Markdown becomes a real page break.
-- * Screenshots are sized to fit the page; narrow ones are drawn smaller.

local NARROW = {
  ["01-signup"] = "55%", ["06-complete-setup"] = "65%", ["07-account-menu"] = "60%",
  ["10-notifications"] = "55%", ["33-guest-checkout-prompt"] = "60%",
  ["64-agent-setup"] = "65%", ["90-mobile-marketplace"] = "38%", ["91-mobile-product"] = "38%",
}

function RawBlock(el)
  if el.format == "html" and el.text:match("pagebreak") then
    return pandoc.RawBlock("openxml", '<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
  end
end

function Image(img)
  local name = img.src:match("([^/]+)%.png$")
  if name and not img.attributes.width then
    img.attributes.width = NARROW[name] or "100%"
  end
  return img
end
