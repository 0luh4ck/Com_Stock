export interface Page<Item> {
  readonly items: readonly Item[];
  readonly total: number;
}

export interface EntityStore<Entity, Create, Patch, Query> {
  findById(id: string): Promise<Entity | null>;
  list(query: Query): Promise<Page<Entity>>;
  create(data: Create): Promise<Entity>;
  update(id: string, patch: Patch): Promise<Entity>;
  archive(id: string, at: Date): Promise<void>;
}
