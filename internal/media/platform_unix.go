//go:build !windows

package media

import (
	"context"
	"fmt"
	"os"
	"os/exec"
	"syscall"
)

// freeBytes returns the bytes available to unprivileged users on dir's
// filesystem.
func freeBytes(dir string) (int64, error) {
	var st syscall.Statfs_t
	if err := syscall.Statfs(dir, &st); err != nil {
		return 0, err
	}
	return int64(st.Bavail) * int64(st.Bsize), nil
}

// lowPriorityCommand runs name through nice at the lowest CPU priority.
func lowPriorityCommand(ctx context.Context, name string, args ...string) *exec.Cmd {
	cmdArgs := append([]string{"-n", "19", name}, args...)
	return exec.CommandContext(ctx, "nice", cmdArgs...)
}

// afterStart makes the started encoder the OOM killer's first target. nice
// execs the tool in place, so the pid is the encoder's. Best effort: the write
// fails silently where /proc is missing (macOS, BSD).
func afterStart(cmd *exec.Cmd) {
	_ = os.WriteFile(fmt.Sprintf("/proc/%d/oom_score_adj", cmd.Process.Pid), []byte("1000"), 0)
}
