#pragma once

#include "WinCompat.h"

#include <vector>
#include <string>

class ClipboardManager {
	std::vector<std::wstring> lastPositions;

public:
	void collateCopied(const wchar_t* textToClip);
	const std::vector<std::wstring>& getData(){ return lastPositions; }
	const wchar_t* showMenuToPaste();
};

extern ClipboardManager g_clipMgr;
