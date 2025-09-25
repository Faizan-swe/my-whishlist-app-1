import {
  BlockStack,
  reactExtension,
  TextBlock,
  Banner,
  useApi
} from "@shopify/ui-extensions-react/customer-account";

export default reactExtension(
  "customer-account.profile.block.render",
  () => <PromotionBanner />
);

function PromotionBanner() {
  const { i18n ,authenticatedAccount} = useApi();
  



  return (
    <Banner>  
      <BlockStack inlineAlignment="center" > 
        <TextBlock>
          the quick 
        </TextBlock>
      </BlockStack>
    </Banner>
  );
}