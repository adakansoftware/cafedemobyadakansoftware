import { connection } from 'next/server'
import { publicMenu } from '@/lib/cafe/menu'
import { OrderForm } from '@/components/operations/customer-forms'
export default async function OrderPage() {
  if (process.env.CAFE_DATA_MODE !== 'fixture') await connection()
  const menu = await publicMenu()
  return <><h1>Sipariş ver.</h1><p className="ops-intro">Kafeden teslim almak için sipariş talebi oluştur. İşletme onayından sonra hazırlanır.</p><OrderForm menu={menu} /></>
}
