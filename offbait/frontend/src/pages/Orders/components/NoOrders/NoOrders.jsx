import Button from '../../../../shared/components/Button/Button'

export default function NoOrders() {
  return (
    <>
      <p>No orders yet — your first catch is waiting.</p>
      <Button to="/shop" arrow>Explore the collection</Button>
    </>
  )
}
