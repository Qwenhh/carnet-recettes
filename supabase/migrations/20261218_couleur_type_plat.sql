-- Couleur par type de plat (refonte visuelle, lot 7)
-- Migration ADDITIVE et rejouable : ne supprime ni ne modifie aucune donnée existante.
-- À copier dans l'éditeur SQL de Supabase (elle n'est jamais lancée par le code).

alter table public.listes_reference add column if not exists couleur text;

-- Couleurs par défaut des types existants (uniquement quand la couleur est encore vide)
update public.listes_reference set couleur = '#F4E0C8' where type = 'type_plat' and nom = 'Plat'            and couleur is null;
update public.listes_reference set couleur = '#DCE7D3' where type = 'type_plat' and nom = 'Entrée'          and couleur is null;
update public.listes_reference set couleur = '#F3E5BD' where type = 'type_plat' and nom = 'Dessert'         and couleur is null;
update public.listes_reference set couleur = '#EFDDE0' where type = 'type_plat' and nom = 'Base'            and couleur is null;
update public.listes_reference set couleur = '#D3E3E3' where type = 'type_plat' and nom = 'Sauce'           and couleur is null;
update public.listes_reference set couleur = '#E6DEEC' where type = 'type_plat' and nom = 'Snack'           and couleur is null;
update public.listes_reference set couleur = '#F6D8D2' where type = 'type_plat' and nom = 'Amuse-bouche'    and couleur is null;
update public.listes_reference set couleur = '#BBD1AF' where type = 'type_plat' and nom = 'Accompagnement' and couleur is null;
update public.listes_reference set couleur = '#E9BDB4' where type = 'type_plat' and nom = 'Sandwich'        and couleur is null;
update public.listes_reference set couleur = '#CFE2F6' where type = 'type_plat' and nom = 'Boisson'         and couleur is null;
update public.listes_reference set couleur = '#CBE7DC' where type = 'type_plat' and nom = 'Salade'          and couleur is null;
update public.listes_reference set couleur = '#A2D3DC' where type = 'type_plat' and nom = 'Soupe'           and couleur is null;
update public.listes_reference set couleur = '#E1C3A6' where type = 'type_plat' and nom = 'Pain'            and couleur is null;
update public.listes_reference set couleur = '#D5C9A3' where type = 'type_plat' and nom = 'Petit-déjeuner'  and couleur is null;
