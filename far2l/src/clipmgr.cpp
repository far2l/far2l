#include "headers.hpp"

#include "lang.hpp"
#include "keys.hpp"
#include "vmenu.hpp"
#include "cmdline.hpp"
#include "manager.hpp"
#include "ctrlobj.hpp"
#include "interf.hpp"

#include "WinCompat.h"
#include "clipmgr.hpp"
#include "clipboard.hpp"

#include <algorithm>
#include <string>
#include <vector>

ClipboardManager g_clipMgr;

void ClipboardManager::collateCopied(const wchar_t* textToClip)
{
    if (!textToClip || !*textToClip)
        return;

    std::wstring text(textToClip);

    constexpr size_t maxHistory = 100;
    constexpr size_t maxDifference = 2;

    auto matches = [&](const std::wstring& existing) {
        if (existing == text)
            return true;

        const auto& shorter = existing.size() < text.size() ? existing : text;
        const auto& longer  = existing.size() < text.size() ? text : existing;

        if (longer.size() - shorter.size() > maxDifference)
            return false;

        return longer.compare(0, shorter.size(), shorter) == 0 ||
               longer.compare(longer.size() - shorter.size(),
                              shorter.size(), shorter) == 0;
    };

    // Remove all matching entries, not just the first.
    lastPositions.erase(
        std::remove_if(lastPositions.begin(), lastPositions.end(), matches),
        lastPositions.end()
    );

    // Insert newest text at the beginning.
    lastPositions.insert(lastPositions.begin(), std::move(text));

    // Limit history to 100 entries.
    if (lastPositions.size() > maxHistory)
        lastPositions.resize(maxHistory);
}


const wchar_t* ClipboardManager::showMenuToPaste() 
{
	VMenu menu(Msg::ClipboardManagerTitle, nullptr, 0, ScrY - 4);
	menu.SetFlags(VMENU_WRAPMODE);
	menu.SetPosition(-1, -1, 0, 0);
	menu.SetBottomTitle(Msg::ClipboardManagerBottom);

	MenuItemEx items[256];
	for(size_t j = 0; j < lastPositions.size(); ++j) {
		items[j].strName = lastPositions[j].c_str();
		items[j].Flags = 0;
		items[j].AccelKey = 0;
		menu.AddItem(&items[j]);
	}
	int emptyPos = lastPositions.size();


	menu.Show();
	while (!menu.Done()) {
		const auto key = menu.ReadInput();
		const int selected = menu.GetSelectPos();
		if (selected < 0) {
			menu.ProcessInput();
			continue;
		}
		switch (key) {
			case KEY_DEL:
			case KEY_NUMDEL:
				menu.Hide();
				lastPositions.erase(lastPositions.begin() + selected);
				menu.DeleteItem(selected);
				menu.Show();
				break;
			case KEY_INS:
			case KEY_F4:
			case KEY_NUMPAD0:
			case KEY_CTRLC:
			case KEY_CTRLX: {
				::CopyToClipboard(lastPositions[selected].c_str());
				menu.Hide();
				auto t = lastPositions[selected];
				lastPositions.erase(lastPositions.begin() + selected);
				lastPositions.insert(lastPositions.begin(), t);
				menu.DeleteItem(selected);

				items[emptyPos].strName = lastPositions[0].c_str();
				items[emptyPos].Flags = 0;
				items[emptyPos].AccelKey = 0;
				menu.AddItem(&items[emptyPos], 0);
                ++emptyPos = 0;

				menu.Show();
				} 
				break;
			default:
				menu.ProcessInput();
				break;
		}
	}

	const int index = menu.Modal::GetExitCode();
	if (index < 0)
		return nullptr;
	return lastPositions[index].c_str();
}
