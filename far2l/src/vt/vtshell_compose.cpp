#include "headers.hpp"
#include "lang.hpp"
#include "interf.hpp"
#include "config.hpp"
#include "vtshell_compose.h"
#include <utils.h>
#include <RandomString.h>
#include <TestPath.h>
#include <errno.h>
#include <atomic>
#include <unistd.h>
#include <fcntl.h>

///////////////////////////////////////////////////////////////////////////////////////

static std::atomic<unsigned int> s_vt_script_id{0};

VT_ComposeCommandExec::VT_ComposeCommandExec(const IVTShellBackend &backend, const char *cd, const char *cmd, bool need_sudo,
	const std::string &start_marker, const std::string &exit_marker, const std::string &user_profile)
{
	if (!need_sudo) {
		need_sudo = (chdir(cd) == -1 && (errno == EACCES || errno == EPERM));
	}
	const char *pwd_file_ext = need_sudo ? ".spwd" : ".pwd";

	unsigned int id = ++s_vt_script_id;
	const auto &name = StrPrintf("vtcmd/%x_%u", (unsigned int)getpid(), id);
	_cmd_script = InMyTemp(name.c_str());
	_pwd_file = _cmd_script + pwd_file_ext;
	Create(backend, cd, cmd, need_sudo, start_marker, exit_marker, user_profile);
	if (!_created) {
		Cleanup();
		_cmd_script = InMyCache(name.c_str());
		_pwd_file = _cmd_script + pwd_file_ext;
		Create(backend, cd, cmd, need_sudo, start_marker, exit_marker, user_profile);
	}
}

VT_ComposeCommandExec::~VT_ComposeCommandExec()
{
	Cleanup();
}

std::string VT_ComposeCommandExec::ResultedWorkingDirectory() const
{
	if (!_created)
		return std::string();

	FDScope fd(open(_pwd_file.c_str(), O_RDONLY));
	if (!fd.Valid()) {
		fprintf(stderr, "%s: error %u opening %s\n",
			__FUNCTION__, errno, _pwd_file.c_str());
		return std::string();
	}

	char buf[PATH_MAX + 1] = {};
	ReadAll(fd, buf, sizeof(buf) - 1);
	size_t len = strlen(buf);
	if (len > 0 && buf[len - 1] == '\n') {
		buf[--len] = 0;
	}

	return buf;
}

void VT_ComposeCommandExec::Create(const IVTShellBackend &backend, const char *cd, const char *cmd, bool need_sudo,
	const std::string &start_marker, const std::string &exit_marker, const std::string &user_profile)
{
	std::string content = backend.MakeScript(cd, cmd, need_sudo, start_marker, _pwd_file, exit_marker, user_profile);
	fprintf(stderr, "VT_ComposeCommandExec::Create(cmd=`%s`) => `%s` after backend.MakeScript\n", cmd, content.c_str());

	unlink(_pwd_file.c_str());
	_fd = open(_cmd_script.c_str(), O_RDWR | O_CREAT | O_TRUNC, 0600);
	if (_fd.Valid()) {
		if (WriteAll(_fd, content.c_str(), content.size()) == content.size()) {
			_created = true;
		}
	}
	fprintf(stderr, "VT_ComposeCommandExec::Create(cmd=`%s`) => `%s`\n", cmd, content.c_str());
}

void VT_ComposeCommandExec::Cleanup()
{
	_fd.CheckedClose();
	if (!_cmd_script.empty()) {
		unlink(_cmd_script.c_str());
	}

	if (!_pwd_file.empty()) {
		unlink(_pwd_file.c_str());
	}
}
