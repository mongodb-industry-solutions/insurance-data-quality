"use client";

import { Badge } from "@via-ds/components/badge";
import { List, ListItem } from "@via-ds/components/list";
import { Text } from "@via-ds/components/typography";

export default function RecordList({
  title,
  badgeVariant,
  items,
  selectedId,
  onSelect,
  getLabel,
  getDescription,
  emptyText,
}) {
  return (
    <section className="flex flex-col min-h-0 flex-1 p-4">
      <div className="flex items-center gap-2 mb-2">
        <Text textStyle="heading3">{title}</Text>
        <Badge variant={badgeVariant}>{items.length}</Badge>
      </div>
      <div className="flex-1 overflow-y-auto">
        {items.length === 0 ? (
          <Text textStyle="body">{emptyText}</Text>
        ) : (
          <List listType="unordered" aria-label={title} style={{ listStyle: "none", padding: 0 }}>
            {items.map((item) => {
              const selected = item._id === selectedId;
              return (
                <ListItem key={item._id} style={{ listStyle: "none" }}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelect(item._id)}
                    className={`w-full text-left px-3 py-2 rounded border cursor-pointer ${
                      selected ? "border-blue-600 bg-blue-50" : "border-transparent hover:bg-gray-100"
                    }`}
                  >
                    <div className="font-medium">{getLabel(item)}</div>
                    <div className="text-sm text-gray-600 truncate">{getDescription(item)}</div>
                  </button>
                </ListItem>
              );
            })}
          </List>
        )}
      </div>
    </section>
  );
}
