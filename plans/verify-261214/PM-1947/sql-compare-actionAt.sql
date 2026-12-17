-- PM-1947: so actionAt (API /config-engine/api/my-work/summary cua tai khoan quan tri, xem mywork-pending.json) voi lich su giao task
-- Ket qua 14/12: ca 11 viec actionAt = ASSIGNED (ACT_HI_IDENTITYLINK), khong = CREATED (ACT_RU_TASK.CREATE_TIME_)
select e.business_key_, t.name_, t.assignee_, to_char(t.create_time_,'YYYY-MM-DD HH24:MI:SS.FF3') created,
       (select to_char(max(l.create_time_),'YYYY-MM-DD HH24:MI:SS.FF3') from act_hi_identitylink l
         where l.task_id_=t.id_ and l.type_='assignee' and lower(l.user_id_)=lower(t.assignee_)) assigned
  from act_ru_task t join act_ru_execution e on e.id_=t.proc_inst_id_
 where e.business_key_ in ('DOC_HEADER:11841','DOC_HEADER:11840','DOC_HEADER:11839','DOC_HEADER:11330','DOC_HEADER:10257',
       'DOC_HEADER:9336','DOC_HEADER:5520','DOC_HEADER:9385','DOC_HEADER:6460','DOC_HEADER:2201','DOC_HEADER:1988') order by 1;
-- vi du 11841: CREATED 2026-11-06 14:30:18.906 | ASSIGNED 14:30:19.016 | actionAt API 2026-11-06T14:30:19.016
-- Task Jira goc (BB doi luong_totruong -> luong_thuky): 675ea090-f231-11f1-99e9-0242ac140006 da hoan thanh 09/12 17:08:48, khong con o Viec cua toi
