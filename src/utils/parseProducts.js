export default function parseProducts(content) {
    const rgx = /\*\*(.*?)\*\*[\s\S]*?Price:\s*([^\r\n]+)[\r\n]+[\s\S]*?(?:Unit of Measure:.*[\r\n]+)?[\s\S]*?Vendor:\s*([^\r\n]+)[\r\n]+[\s\S]*?Brand:\s*([^\r\n]+)[\r\n]+[\s\S]*?\[Product Link\]\((.*?)\)[\s\S]*?\[Image Link\]\((.*?)\)/g

    const items = []
    let m
    while ((m = rgx.exec(content)) !== null) {
      items.push({
        name: m[1].trim(),
        price: m[2].trim(),
        vendor: m[3].trim(),
        brand: m[4].trim(),
        link: m[5].trim(),
        image: m[6].trim()
      })
    }
    return items
  }