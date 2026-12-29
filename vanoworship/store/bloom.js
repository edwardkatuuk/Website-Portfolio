export const checkout = 'https://lynk.id/vanoworship/mmlxpv25yy9k/checkout'

export const storePath = lang => lang === 'id' ? '/vanoworship/id/store/' : '/vanoworship/store/'

export function bloomOffer(lang) {
  const id = lang === 'id'
  const format = n => id ? 'Rp' + n.toLocaleString('id-ID') : 'IDR ' + n.toLocaleString('en-US')
  const price = 99000
  const regular = 129000
  return {
    price: format(price),
    regular: format(regular),
    saving: (id ? 'Hemat ' : 'Save ') + format(regular - price),
    buy: id ? 'Beli sekarang' : 'Buy now',
  }
}
