import React, { type ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export interface DataTableColumn<Row> {
  key: string;
  header: ReactNode;
  width: number;
  render: (row: Row) => ReactNode;
}

export interface DataTableProps<Row> {
  columns: readonly DataTableColumn<Row>[];
  data: readonly Row[];
  rowKey: (row: Row) => string;
  emptyText?: string;
  scrollHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function DataTable<Row>({
  columns,
  data,
  rowKey,
  emptyText = 'No data to show.',
  scrollHint,
  style,
  testID,
}: DataTableProps<Row>) {
  const theme = useTheme();
  const tableWidth = columns.reduce((width, column) => width + column.width, 0);

  return (
    <View testID={testID} style={[{ width: '100%' }, style]}>
      {scrollHint ? (
        <Text tone="muted" variant="caption" style={{ marginBottom: theme.spacing.sm }}>
          {scrollHint}
        </Text>
      ) : null}
      {data.length === 0 ? (
        <View
          accessibilityRole="text"
          accessibilityLabel={emptyText}
          style={{
            borderColor: theme.colors.border,
            borderRadius: theme.radii.small,
            borderWidth: 1,
            justifyContent: 'center',
            minHeight: 96,
            padding: theme.spacing.md,
          }}
        >
          <Text>{emptyText}</Text>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator
          testID={testID ? `${testID}-scroll` : undefined}
          contentContainerStyle={{ minWidth: '100%' }}
        >
          <View style={{ width: tableWidth }}>
            <View
              accessibilityRole="header"
              style={{
                backgroundColor: theme.colors.pageBackground,
                borderBottomColor: theme.colors.border,
                borderBottomWidth: 1,
                flexDirection: 'row',
              }}
            >
              {columns.map((column) => (
                <View
                  key={column.key}
                  style={{
                    borderRightColor: theme.colors.border,
                    borderRightWidth: 1,
                    justifyContent: 'center',
                    minHeight: 48,
                    paddingHorizontal: theme.spacing.sm,
                    width: column.width,
                  }}
                >
                  {typeof column.header === 'string' ? (
                    <Text style={{ fontWeight: '700' }}>{column.header}</Text>
                  ) : (
                    column.header
                  )}
                </View>
              ))}
            </View>
            {data.map((row) => (
              <View
                key={rowKey(row)}
                accessibilityRole="summary"
                style={{
                  borderBottomColor: theme.colors.border,
                  borderBottomWidth: 1,
                  flexDirection: 'row',
                  minHeight: 64,
                }}
              >
                {columns.map((column) => (
                  <View
                    key={`${rowKey(row)}-${column.key}`}
                    style={{
                      borderRightColor: theme.colors.border,
                      borderRightWidth: 1,
                      justifyContent: 'center',
                      minHeight: 64,
                      paddingHorizontal: theme.spacing.sm,
                      paddingVertical: theme.spacing.sm,
                      width: column.width,
                    }}
                  >
                    {column.render(row)}
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
