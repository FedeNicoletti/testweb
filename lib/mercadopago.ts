import axios from "axios";
export interface MPItem {
  id: string,
  title: string,
  unit_price: number,
  quantity: number
}
export interface MPBackUrls {
  failure: string,
  pending: string,
  success: string,
}
export enum MPReturnState { approved = "approved", all = "all" }
export interface MPCheckoutBody {
  items: MPItem[],
  back_urls: MPBackUrls,
  auto_return: MPReturnState,
  notification_url: string,
  metadata: { userId: string, courseId: string, couponCode?: string }
}
export const mercadopago = axios.create({
  baseURL: "https://api.mercadopago.com",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${process.env.MERCADOPAGO_TOKEN}`,
  },
})

export const checkout = async (body: MPCheckoutBody) => {
  const { data } = await mercadopago.post("checkout/preferences", body)
  return data
}
export const payment = async (id: string) => {
  const { data } = await mercadopago.get(`v1/payments/${id}`)
  return data
}
