import {
  reactExtension,
  BlockStack,
  InlineStack,
  Button,
  Image,
  Text,
  Card,
  useApi,
} from '@shopify/ui-extensions-react/customer-account';
import { useEffect, useState } from 'react';

export default reactExtension(
  'customer-account.profile.block.render',
  () => <App />,
);

function App() {
  const [data, setData] = useState([]);
  const baseUrl = 'https://strand-look-valuable-nova.trycloudflare.com';

  const { authenticatedAccount } = useApi();
  const customerId = authenticatedAccount.customer.current.id?.replace(
    'gid://shopify/Customer/',
    '',
  );

  // Fetch wishlist
  useEffect(() => {
    if (!customerId) return;
    fetch(`${baseUrl}/api/get-all-wishlist?customerId=${customerId}`)
      .then((response) => response.json())
      .then((json) => setData(json.data || []))
      .catch((err) => console.error(err));
  }, [customerId]);

  // Handle remove wishlist item
  async function handleRemove(productId) {
    try {
      const res = await fetch(`${baseUrl}/api/remove-wishlist-item`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerId, productId }),
      });

      const json = await res.json();
      if (json.ok) {
        setData((prev) => prev.filter((item) => item.productId !== productId));
      } else {
        console.error('Failed to remove item:', json.message);
      }
    } catch (err) {
      console.error('Error removing item:', err);
    }
  }

  return (
    <BlockStack spacing="loose">
      <Text size="extraLarge" emphasis="bold">
        ❤️ My Wishlist
      </Text>

      {data.length === 0 ? (
        <Card>
          <BlockStack spacing="tight" inlineAlignment="center">
            <Text size="medium" appearance="subdued">
              Your wishlist is empty. Start adding products you love!
            </Text>
          </BlockStack>
        </Card>
      ) : (
        // Grid-style layout
        <InlineStack spacing="base" wrap={true}>
          {data.map((w) => (
            <Card key={w.id} padding="tight" border="base" cornerRadius="large">
              <BlockStack spacing="tight" inlineAlignment="center">
                {/* Small image */}
                <Image
                  source={w.productImage || '/placeholder.png'}
                  border="base"
                  borderRadius="loose"
                  style={{
                    width: 120,
                    height: 120,
                    objectFit: 'cover',
                  }}
                />

                {/* Title */}
                <Text size="small" emphasis="bold" alignment="center">
                  {w.productTitle}
                </Text>

                {/* Remove button only */}
                <Button
                  kind="secondary"
                  appearance="critical"
                  size="small"
                  onPress={() => handleRemove(w.productId)}
                >
                  Remove
                </Button>
              </BlockStack>
            </Card>
          ))}
        </InlineStack>
      )}
    </BlockStack>
  );
}
