export function shouldRespond(texto) {
    const t = texto.toLowerCase()
  
    return (
      t.includes('casa') ||
      t.includes('venda') ||
      t.includes('imóvel') ||
      t.includes('imóveis') ||
      t.includes('vendendo') ||
      t.includes('valor') ||
      t.includes('preço') ||
      t.includes('negociação') ||
      t.includes('negocia') ||
      t.includes('negociar') ||
      t.includes('negociando') ||
      t.includes('negociável') ||
      t.includes('financiamento') ||
      t.includes('financiar') ||
      t.includes('financiando') ||
      t.includes('financiável') ||
      t.includes('financiável') ||
      t.includes('caixa economica federal') ||
      t.includes('cef') ||
      t.includes('cef') ||
      t.includes('permuta')
    )
  }