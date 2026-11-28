import { Button } from 'heroui-native';
import { Text, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-background px-6">
      <Text className="text-2xl font-semibold text-foreground">InsatSb</Text>
      <Button>
        <Button.Label>Get started</Button.Label>
      </Button>
    </View>
  );
}
