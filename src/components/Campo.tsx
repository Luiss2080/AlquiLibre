import { Text, TextInput, View, type TextInputProps } from 'react-native';

type Props = TextInputProps & { etiqueta: string; error?: string };

export function Campo({ etiqueta, error, ...resto }: Props) {
  return (
    <View className="gap-1">
      <Text className="text-ink font-semibold">{etiqueta}</Text>
      <TextInput
        accessibilityLabel={etiqueta}
        placeholderTextColor="#94a3b8"
        className={`bg-white rounded-2xl px-4 h-12 text-ink border ${error ? 'border-red-500' : 'border-slate-200'}`}
        {...resto}
      />
      {error ? <Text className="text-red-600 text-sm">{error}</Text> : null}
    </View>
  );
}
