import type { FamilyMember } from '../types';

interface MemberPanelProps {
  familyName: string;
  members: FamilyMember[];
  selectedMemberId: string;
  onSelectMember: (memberId: string) => void;
  onAddMember: () => void;
  onEditMember: (member: FamilyMember) => void;
  onDeleteMember: (memberId: string) => void;
  deleteMessage: string | null;
}

export function MemberPanel({
  familyName,
  members,
  selectedMemberId,
  onSelectMember,
  onAddMember,
  onEditMember,
  onDeleteMember,
  deleteMessage
}: MemberPanelProps) {
  return (
    <aside className="member-panel">
      <div>
        <p className="eyebrow">家庭容器</p>
        <h1>{familyName}</h1>
      </div>
      <button className="secondary-button" type="button" onClick={onAddMember}>添加成员</button>
      <div className="member-list">
        {members.map((member) => (
          <div className={`member-row ${member.id === selectedMemberId ? 'is-selected' : ''}`} key={member.id}>
            <button type="button" onClick={() => onSelectMember(member.id)}>
              <span className="member-dot" style={{ background: member.color }} />
              <span>
                <strong>{member.name}</strong>
                <small>{member.role}</small>
              </span>
            </button>
            <div className="row-actions">
              <button type="button" onClick={() => onEditMember(member)}>编辑</button>
              <button type="button" onClick={() => onDeleteMember(member.id)}>删除</button>
            </div>
          </div>
        ))}
      </div>
      {deleteMessage ? <p className="inline-error">{deleteMessage}</p> : null}
    </aside>
  );
}
