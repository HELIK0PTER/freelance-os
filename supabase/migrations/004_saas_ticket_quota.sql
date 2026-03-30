-- PostgreSQL function and trigger to enforce SaaS ticket quotas

create or replace function enforce_saas_ticket_quota()
returns trigger language plpgsql as $$
declare
  v_project_type text;
  v_is_saas boolean;
  v_active_ticket_count int;
  v_contact_email text;
begin
  -- Retrieve project details to see if it's SaaS
  select type, is_saas into v_project_type, v_is_saas
  from projects
  where id = new.project_id;
  
  -- The criteria for SaaS is either type = 'saas' or is_saas = true
  if v_project_type = 'saas' or v_is_saas = true then
    
    -- Find the contact's email creating the ticket
    select email into v_contact_email
    from contacts
    where id = new.contact_id;
    
    -- Count open tickets for this contact on ANY saas project
    select count(*) into v_active_ticket_count
    from tickets t
    join contacts c on c.id = t.contact_id
    where c.email = v_contact_email
      and t.status not in ('Terminé', 'Annulé') -- 'Terminé', 'Annulé' represent closed states in this app
      and t.project_id in (select id from projects where type = 'saas' or is_saas = true);
      
    if v_active_ticket_count >= 5 then
      raise exception 'SaaS Ticket Limit Exceeded: User % already has % open tickets across all SaaS projects. Maximum allowed is 5.', v_contact_email, v_active_ticket_count;
    end if;
  end if;
  
  return new;
end;
$$;

create trigger tr_enforce_saas_ticket_quota
  before insert on tickets
  for each row execute function enforce_saas_ticket_quota();
