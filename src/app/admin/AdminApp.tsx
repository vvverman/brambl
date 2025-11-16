"use client";

import { Admin, Resource, ListGuesser, EditGuesser } from "@/components/admin";
import dataProvider from "ra-data-simple-prisma";

export default function AdminApp() {
  return (
    <Admin dataProvider={dataProvider("/api/admin")}>
      <Resource name="users" list={ListGuesser} edit={EditGuesser} />
      <Resource name="posts" list={ListGuesser} edit={EditGuesser} />
      {/* Добавь сюда другие ресурсы */}
    </Admin>
  );
}
