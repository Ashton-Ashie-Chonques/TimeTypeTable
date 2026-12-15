let plannerData = {
    name: "",
    chronotype: "",
    sleepBegin: "",
    sleepEnd: "",
    workBegin: "",
    workEnd: "",
    timeslots: []
};

function initializePlannerData(name, chronotype, sleepBegin, sleepEnd, workBegin, workEnd) {

    plannerData = {
        name: name,
        chronotype: chronotype,
        sleepBegin: sleepBegin,
        sleepEnd: sleepEnd,
        workBegin: workBegin,
        workEnd: workEnd,
        timeslots: []
    };

}

const CLIENT_ID = '438047765013-5icu72bkgeucjrqk524s9s5k8mh836mr.apps.googleusercontent.com';
const FILE_NAME = 'chronotype_data.json';
const SCOPE = 'https://www.googleapis.com/auth/drive.file';

// change to appropriate buttons
const firstLoadButton = document.getElementById('firstLoadButton');
const loadButton = document.getElementById('loadButton');
const restoreBtn = document.getElementById('saveButton');
const statusText = document.getElementById('statusText');

let tokenClient = null;
let pendingAction = null;

/*
function setStatus(message) {
    statusText.textContent = message;
    statusText.hidden = !message;
}
*/

function setBusy(isBusy) {
    firstLoadButton.disabled = isBusy;
    loadButton.disabled = isBusy;
    restoreBtn.disabled = isBusy;
}

function initClient() {
    
    alert('snep');
    alert(JSON.stringify({
        hasWindow: Boolean(window),
        hasGoogle: Boolean(window.google),
        hasGoogleAccounts: Boolean(window.google?.accounts),
        hasGoogleOauth2: Boolean(window.google?.accounts?.oauth2),
    }));
    if (!CLIENT_ID || !window.google?.accounts?.oauth2 || tokenClient) return;
                alert('hehe');

    tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPE,
        callback: async (res) => {
            if (res.error || !res.access_token) {
                // setStatus(`Auth failed: ${res.error || 'No access token'}`);
                alert(`Auth failed: ${res.error || 'No access token'}`);
                setBusy(false);
                return;
            }

            const action = pendingAction;
            pendingAction = null;

            if (action) {
                try {
                    await action(res.access_token);
                } catch (err) {
                    alert(err instanceof Error ? err.message : 'Drive operation failed');
                    // setStatus(err instanceof Error ? err.message : 'Drive operation failed');
                } finally {
                    setBusy(false);
                }
            }
        },
    });
}

function runWithDriveToken(action) {
    initClient();
    if (!tokenClient) {
        // setStatus('Google sign-in script not ready yet.');
        alert('Google sign-in script not ready yet.');
        return;
    }

    setBusy(true);
    // setStatus('Waiting for Google Drive permission...');
        alert('Waiting for Google Drive permission...');
    pendingAction = action;
    tokenClient.requestAccessToken({ prompt: '' });
}

async function findBackupFileId(token) {
    const q = encodeURIComponent(`name = '${FILE_NAME}' and trashed = false`);
    const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)&spaces=drive`,
        { headers: { Authorization: `Bearer ${token}` } }
    );

    if (!res.ok) throw new Error('Failed to search Google Drive');
    const data = await res.json();
    return data.files?.[0]?.id ?? null;
}

function handleBackup() {
    runWithDriveToken(async (token) => {
        // setStatus('Saving backup to Google Drive...');
        alert('Saving backup to Google Drive...');
        const payload = JSON.stringify(
            plannerData,
            null,
            4
        );

        const existingId = await findBackupFileId(token);

        if (existingId) {
            const res = await fetch(
                `https://www.googleapis.com/upload/drive/v3/files/${existingId}?uploadType=media`,
                {
                    method: 'PATCH',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: payload,
                }
            );
            if (!res.ok) throw new Error('Failed to update backup file');
        } else {
            const boundary = '-------314159265358979323846';
            const metadata = JSON.stringify({
                name: FILE_NAME,
                mimeType: 'application/json',
            });
            const multipartBody =
                `--${boundary}\r\n` +
                `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
                `${metadata}\r\n` +
                `--${boundary}\r\n` +
                `Content-Type: application/json\r\n\r\n` +
                `${payload}\r\n` +
                `--${boundary}--`;

            const res = await fetch(
                'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': `multipart/related; boundary=${boundary}`,
                    },
                    body: multipartBody,
                }
            );
            if (!res.ok) throw new Error('Failed to create backup file');
        }

        // setStatus('Backup saved to Google Drive.');
        alert('Backup saved to Google Drive.');
    });
}

function handleRestore() {
    // runWithDriveToken(async (token) => {
    //     // setStatus('Looking for backup in Google Drive...');
    //     const fileId = await findBackupFileId(token);
    //     if (!fileId) {
    //         // setStatus('No backup file found in Google Drive.');
    //         return;
    //     }

    //     const res = await fetch(
    //         `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    //         { headers: { Authorization: `Bearer ${token}` } }
    //     );
    //     if (!res.ok) throw new Error('Failed to download backup file');

    //     const restoredData = await res.json(); 
    //     try {

    //         plannerData = restoredData;

    //         if (
    //             !Array.isArray(
    //                 plannerData.timeslots
    //             )
    //         ) {
    //             plannerData.timeslots = [];
    //         }

    //         if (
    //             plannerData.name
    //         ) {
    //             document.getElementById(
    //                     "homeHeading"
    //                 )
    //                 .textContent = `Welcome, ${plannerData.name}!`;
    //         }

    //         document.getElementById(
    //                 "firstTimeScreen"
    //             )
    //             .style.display = "none";

    //         document.getElementById(
    //                 "questionnaireScreen"
    //             )
    //             .style.display = "none";

    //         document.getElementById(
    //                 "homeScreen"
    //             )
    //             .style.display = "flex";

    //         document.getElementById("topbar").style.display = "flex";

    //         renderCalendar();

    //     } catch (error) {
    //         alert(
    //             "Invalid JSON file."
    //         );
    //         console.error(error);
    //     }
    // })
};


window.addEventListener('load', initClient);
firstLoadButton.addEventListener('click', handleBackup);
loadButton.addEventListener('click', handleRestore);
restoreBtn.addEventListener('click', handleBackup);