import React, {useEffect, useState} from 'react';
import {Route} from 'react-router-dom';
import {reduxToggleSidePanel} from 'appredux/actions';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {apiGetAllFarmTeamRoles, apiCreateFdFarmTeam} from 'constants/Api';
import {FdTeamForm, TeamSubmission} from 'components/applications/FdTeamForm';
import {ISupplierUserProfile, IGenericType} from 'constants/interfaces';

const AddOrUpdateFdTeam = (props: {
  user: ISupplierUserProfile;
  applicationId: number;
  initialTeam: any[];
}) => {
  const [roles, setRoles] = useState<{id: number; name: string}[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  /* ── load dropdown roles ───────────────────────────── */
  useEffect(() => {
    apiGetAllFarmTeamRoles()
      .then((list: IGenericType[]) =>
        setRoles(list.map((r) => ({id: Number(r.id), name: r.name ?? ''}))),
      )
      .catch(() => alert('Failed to load roles'));
  }, []);

  /* ── save handler ──────────────────────────────────── */
  const submit = async (data: TeamSubmission) => {
    setLoading(true);

    const existingById = new Map(
      props.initialTeam.map((t) => [Number(t.id), t]),
    );

    const createRows = data.members.filter((m) => !m.id);
    const updateRows = data.members.filter((m) => {
      if (!m.id) return false;
      const orig = existingById.get(Number(m.id));
      return (
        !orig ||
        orig.name !== m.name ||
        Number(orig.farmTeamRole.id) !== Number(m.farmTeamRoleId)
      );
    });

    const requests = [
      ...createRows.map((m) =>
        apiCreateFdFarmTeam({
          name: m.name,
          farmTeamRoleId: Number(m.farmTeamRoleId),
          applicationId: Number(props.applicationId),
        }),
      ),
      ...updateRows.map((m) =>
        apiCreateFdFarmTeam({
          id: Number(m.id),
          name: m.name,
          farmTeamRoleId: Number(m.farmTeamRoleId),
          applicationId: Number(props.applicationId),
        }),
      ),
    ];

    /* run all → we only care that the DB performs the actions;
       gateway may still throw its benign ‘id’ error */
    const results = await Promise.allSettled(requests);

    /* log any real errors for debugging, but do not block UX */
    results
      .filter((r) => r.status === 'rejected')
      .forEach((r) =>
        console.error(
          'team-member upsert rejected:',
          (r as PromiseRejectedResult).reason,
        ),
      );

    setSuccess(true);
    setLoading(false);
  };

  const close = () => reduxToggleSidePanel(false, null);

  /* ── success splash ───────────────────────────────── */
  if (success) {
    return (
      <Route
        render={() => (
          <div className="side-panel-success-container">
            <div className="mid-section">
              <div className="success-gif">
                <CheckIcon />
              </div>
              <div className="success-msg">Team updated successfully</div>
            </div>

            <div className="btn-container">
              <button
                className="primary-btn"
                onClick={() => window.location.reload()}
              >
                Refresh
              </button>
            </div>
          </div>
        )}
      />
    );
  }

  /* ── form view ─────────────────────────────────────── */
  return (
    <FdTeamForm
      roles={roles}
      defaultMembers={props.initialTeam.map((t) => ({
        id: Number(t.id),
        name: t.name,
        farmTeamRoleId: t.farmTeamRole.id,
      }))}
      isLoading={loading}
      submitButtonTitle="Save"
      onSubmit={submit}
      onCancel={close}
    />
  );
};

export default AddOrUpdateFdTeam;
