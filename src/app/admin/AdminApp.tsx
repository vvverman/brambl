import { Admin } from '@/components/admin/admin';
import { Resource } from 'ra-core';
import { ListGuesser, EditGuesser, ShowGuesser, CreateGuesser } from '@/components/admin';
import { dataProvider } from '@/lib/dataProvider';
import { User2, FileText, MessageCircle, Heart, Bookmark, Bell, Folder } from 'lucide-react';

export default function AdminApp() {
  return (
    <Admin dataProvider={dataProvider}>
      <Resource name='User' icon={User2} list={ListGuesser} edit={EditGuesser} show={ShowGuesser} create={CreateGuesser} />
      <Resource name='Post' icon={FileText} list={ListGuesser} edit={EditGuesser} show={ShowGuesser} create={CreateGuesser} />
      <Resource name='Comment' icon={MessageCircle} list={ListGuesser} edit={EditGuesser} show={ShowGuesser} create={CreateGuesser} />
      <Resource name='Like' icon={Heart} list={ListGuesser} edit={EditGuesser} show={ShowGuesser} create={CreateGuesser} />
      <Resource name='Bookmark' icon={Bookmark} list={ListGuesser} edit={EditGuesser} show={ShowGuesser} create={CreateGuesser} />
      <Resource name='Notification' icon={Bell} list={ListGuesser} edit={EditGuesser} show={ShowGuesser} create={CreateGuesser} />
      <Resource name='Category' icon={Folder} list={ListGuesser} edit={EditGuesser} show={ShowGuesser} create={CreateGuesser} />
    </Admin>
  );
}
