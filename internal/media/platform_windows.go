//go:build windows

package media

import (
	"context"
	"os/exec"
	"syscall"
	"unsafe"
)

// Process creation flag for the lowest scheduling class above realtime-idle;
// Windows has no nice(1).
const belowNormalPriorityClass = 0x00004000

var procGetDiskFreeSpaceExW = syscall.NewLazyDLL("kernel32.dll").NewProc("GetDiskFreeSpaceExW")

// freeBytes returns the bytes available to the calling user on dir's volume.
func freeBytes(dir string) (int64, error) {
	path, err := syscall.UTF16PtrFromString(dir)
	if err != nil {
		return 0, err
	}
	var freeToCaller, total, totalFree uint64
	r, _, callErr := procGetDiskFreeSpaceExW.Call(
		uintptr(unsafe.Pointer(path)),
		uintptr(unsafe.Pointer(&freeToCaller)),
		uintptr(unsafe.Pointer(&total)),
		uintptr(unsafe.Pointer(&totalFree)),
	)
	if r == 0 {
		return 0, callErr
	}
	return int64(freeToCaller), nil
}

// lowPriorityCommand runs name directly in the below-normal priority class.
func lowPriorityCommand(ctx context.Context, name string, args ...string) *exec.Cmd {
	cmd := exec.CommandContext(ctx, name, args...)
	cmd.SysProcAttr = &syscall.SysProcAttr{CreationFlags: belowNormalPriorityClass}
	return cmd
}

// afterStart is a no-op: Windows has no OOM score to adjust.
func afterStart(*exec.Cmd) {}
